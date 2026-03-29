import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { hasAccessToFeature, Feature, SubscriptionPlan } from './src/config/permissions.js';
import { getAuth } from 'firebase-admin/auth'; // Pridaj tento import hore

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-change-this';

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.error("FATAL ERROR: Premenná prostredia JWT_SECRET nie je nastavená!");
  process.exit(1);
}

// Rate Limiter pre autentifikáciu
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minút
  max: 10, // Maximálne 10 pokusov z jednej IP adresy
  message: { error: 'Príliš veľa pokusov. Skúste to znova o 15 minút.' }
});

const PORT = 3000;

let fdb: any = null;

// Lazy initialization of Firebase
async function getDb() {
  if (fdb) return fdb;

  try {
    const { default: admin } = await import('firebase-admin');
    const { getFirestore } = await import('firebase-admin/firestore');

    if (!admin.apps.length) {
      const privateKey = process.env.FIREBASE_PRIVATE_KEY;
      const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
      const projectId = process.env.VITE_FIREBASE_PROJECT_ID;

      if (privateKey && clientEmail && projectId) {
        const formattedKey = privateKey
          .replace(/\\n/g, '\n')
          .replace(/^"(.*)"$/, '$1')
          .trim();

        admin.initializeApp({
          credential: admin.credential.cert({
            projectId,
            clientEmail,
            privateKey: formattedKey,
          }),
        });
        console.log("Firebase Admin initialized via Service Account.");
      } else if (projectId) {
        admin.initializeApp({ projectId });
        console.log("Firebase Admin initialized via Project ID.");
      } else {
        console.warn("Firebase credentials missing. Database will not be available.");
      }
    }
    
    if (admin.apps.length > 0) {
      const databaseId = process.env.VITE_FIREBASE_DATABASE_ID;
      fdb = databaseId ? getFirestore(databaseId) : getFirestore();
      return fdb;
    }
  } catch (error) {
    console.error("Firebase Admin initialization error:", error);
  }
  return null;
}

// Middleware na kontrolu DB
const checkDb = async (req: any, res: any, next: any) => {
  const db = await getDb();
  if (!db) {
    return res.status(503).json({ 
      error: 'Database not available', 
      message: 'Server nie je správne prepojený s databázou. Skontrolujte nastavenia Firebase.' 
    });
  }
  next();
};

// Auth Middleware
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ error: 'Missing token' });
  
  try {
    // ✨ NOVÝ RIADOK: Prebudíme Firebase pred overovaním tokenu
    await getDb(); 

    // Firebase Admin overí, či je token platný a nevyexpirovaný
    const decodedToken = await getAuth().verifyIdToken(token);
    
    // Do req.user si uložíme ID používateľa z Firebase
    req.user = { 
        id: decodedToken.uid, 
        email: decodedToken.email 
    };
    next();
  } catch (error) {
    console.error('Chyba pri overovaní tokenu:', error);
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// RBAC Middleware
const requireFeature = (requiredFeature: Feature) => {
  return async (req: any, res: any, next: any) => {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ error: 'Unauthorized', message: 'Pre prístup k tejto funkcii musíte byť prihlásený.' });
      }

      // 1. Try to get plan from token (if we added it there)
      let userPlan: SubscriptionPlan = req.user.plan;

      // 2. If not in token, fetch from DB
      if (!userPlan) {
        const db = await getDb();
        if (db) {
          const userDoc = await db.collection('users').doc(req.user.id).get();
          if (userDoc.exists) {
            userPlan = userDoc.data()?.plan;
          }
        }
      }

      // Default to 'free' if no plan is found
      if (!userPlan) {
        userPlan = 'free';
      }

      // 3. Check permissions
      if (!hasAccessToFeature(userPlan, requiredFeature)) {
        return res.status(403).json({ 
          error: 'Forbidden', 
          message: `Váš aktuálny balík '${userPlan.toUpperCase()}' neobsahuje prístup k modulu: ${requiredFeature}. Pre odomknutie tejto funkcie prejdite na vyšší balík.`,
          requiredFeature,
          currentPlan: userPlan
        });
      }

      req.user.plan = userPlan;
      next();
    } catch (error) {
      console.error(`[RBAC Error] Chyba pri overovaní prístupu k ${requiredFeature}:`, error);
      return res.status(500).json({ error: 'Internal Server Error', message: 'Vyskytla sa chyba pri overovaní vašich oprávnení.' });
    }
  };
};

// --- API ROUTES ---

app.get('/api/health', async (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    dbConnected: !!(await getDb()) 
  });
});

app.get('/api/ping', (req, res) => {
  res.json({ message: 'pong' });
});

app.post('/api/auth/register', authLimiter, checkDb, async (req, res) => {
  // ✨ 1. Pridali sme terms_accepted sem:
  const { email, password, name, company_name, terms_accepted } = req.body;
  const db = await getDb();
  
  try {
    // 1. Vytvoríme používateľa priamo vo Firebase Authentication
    const userRecord = await getAuth().createUser({
      email: email,
      password: password,
      displayName: name,
    });

    // 2. Vytvoríme mu profil v našej databáze
    const userRef = db.collection('users').doc(userRecord.uid);
    const userData = { 
      uid: userRecord.uid, 
      email, 
      name, 
      company_name: company_name || null,
      // ✨ 2. Zmenili sme natvrdo 'false' na premennú z frontendu:
      terms_accepted: terms_accepted || false, 
      created_at: new Date().toISOString(),
      plan: 'free',
      subscription_status: 'active',
      stripe_customer_id: null
    };
    
    await userRef.set(userData);
    
    res.json({ 
        success: true, 
        message: 'Účet vytvorený. Prosím, prihláste sa na frontende.',
        user: userData 
    });
    
  } catch (e: any) { 
    console.error("Register error:", e);
    res.status(400).json({ error: 'Chyba pri registrácii', details: e.message }); 
  }
});


app.post('/api/auth/google', checkDb, async (req, res) => {
  const { email, name, uid } = req.body;
  const db = await getDb();
  try {
    let userDoc = await db.collection('users').doc(uid).get();
    if (!userDoc.exists) {
      const userQuery = await db.collection('users').where('email', '==', email).limit(1).get();
      if (!userQuery.empty) {
        userDoc = userQuery.docs[0];
      } else {
        const newUser = {
          uid,
          email,
          name,
          terms_accepted: false,
          created_at: new Date().toISOString(),
          theme_color: '#10b981',
          plan: 'free',
          subscription_status: 'active',
          stripe_customer_id: null
        };
        await db.collection('users').doc(uid).set(newUser);
        userDoc = await db.collection('users').doc(uid).get();
      }
    }
    const token = jwt.sign({ id: userDoc.id, email }, JWT_SECRET);
    const userData = userDoc.data()!;
    delete userData.password;
    res.json({ token, user: { id: userDoc.id, ...userData } });
  } catch (e: any) {
    console.error("Google auth error:", e);
    res.status(500).json({ error: 'Chyba pri Google prihlásení', details: e.message });
  }
});

app.get('/api/auth/me', authenticateToken, checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const userDoc = await db.collection('users').doc(req.user.id).get();
    if (!userDoc.exists) return res.status(404).json({ error: 'User not found' });
    const userData = userDoc.data()!;
    delete userData.password;
    res.json({ id: userDoc.id, ...userData });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/auth/me', authenticateToken, checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const allowedFields = ['name', 'company_name', 'job_position', 'logo_url', 'theme_color', 'ico', 'dic', 'address', 'street', 'zip', 'city', 'phone', 'notifications_enabled', 'notification_interval', 'terms_accepted', 'avatar_url'];
    const updateData: any = {};
    
    Object.keys(req.body).forEach(key => {
      if (allowedFields.includes(key)) {
        updateData[key] = req.body[key];
      }
    });

    if (Object.keys(updateData).length > 0) {
      await db.collection('users').doc(req.user.id).update(updateData);
    }
    const userDoc = await db.collection('users').doc(req.user.id).get();
    res.json({ id: userDoc.id, ...userDoc.data() });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/auth/me', authenticateToken, checkDb, async (req: any, res) => {
  const db = await getDb();
  const userId = req.user.id;

  try {
    const batch = db.batch();

    // 1. Zmazať časové záznamy
    const entries = await db.collection('time_entries').where('user_id', '==', userId).get();
    entries.docs.forEach(doc => batch.delete(doc.ref));
    
    // 2. Zmazať projekty
    const projects = await db.collection('projects').where('user_id', '==', userId).get();
    projects.docs.forEach(doc => batch.delete(doc.ref));

    // 3. Zmazať klientov
    const clients = await db.collection('clients').where('user_id', '==', userId).get();
    clients.docs.forEach(doc => batch.delete(doc.ref));
    
    // 4. Zmazať používateľa
    const userRef = db.collection('users').doc(userId);
    batch.delete(userRef);

    await batch.commit();
    res.json({ success: true, message: 'Účet a všetky dáta boli vymazané.' });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Funkcia na simuláciu úspešnej platby a zmenu plánu na PRO
async function upgradeUserToPro(userId: string) {
  const db = await getDb();
  const userRef = db.collection('users').doc(userId);
  
  const userDoc = await userRef.get();
  if (!userDoc.exists) {
    throw new Error('Používateľ nebol nájdený');
  }

  await userRef.update({
    plan: 'pro',
    subscription_status: 'active',
    // stripe_customer_id: 'cus_123456789' // Tu by sa uložilo reálne Stripe ID
  });

  return await userRef.get();
}

// Endpoint pre otestovanie funkcie upgradeUserToPro
app.post('/api/admin/users/:id/upgrade', authenticateToken, checkDb, async (req: any, res) => {
  try {
    const updatedUserDoc = await upgradeUserToPro(req.params.id);
    res.json({ success: true, user: { id: updatedUserDoc.id, ...updatedUserDoc.data() } });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Middleware to check if user is an admin
const requireAdmin = async (req: any, res: any, next: any) => {
  try {
    const db = await getDb();
    const userDoc = await db.collection('users').doc(req.user.id).get();
    const userData = userDoc.data();
    
    if (!userData || (userData.role !== 'super_admin' && userData.role !== 'content_admin')) {
      return res.status(403).json({ error: 'Prístup odmietnutý. Vyžadujú sa admin práva.' });
    }
    
    next();
  } catch (error) {
    console.error('Admin check error:', error);
    res.status(500).json({ error: 'Chyba pri overovaní admin práv.' });
  }
};

// Dashboard Settings API
app.get('/api/dashboard-settings', authenticateToken, async (req: any, res: any) => {
  try {
    const db = await getDb();
    const settingsDoc = await db.collection('settings').doc('dashboard').get();
    
    if (!settingsDoc.exists) {
      // Default settings
      return res.json({
        bannerImage: '',
        bannerLink: '',
        isBannerVisible: true,
        news: []
      });
    }
    
    res.json(settingsDoc.data());
  } catch (error) {
    console.error('Dashboard settings fetch error:', error);
    res.status(500).json({ error: 'Nepodarilo sa načítať nastavenia dashboardu.' });
  }
});

app.patch('/api/dashboard-settings', authenticateToken, requireAdmin, async (req: any, res: any) => {
  try {
    const db = await getDb();
    const { bannerImage, bannerLink, isBannerVisible, news } = req.body;
    
    const settings = {
      bannerImage: bannerImage || '',
      bannerLink: bannerLink || '',
      isBannerVisible: isBannerVisible !== undefined ? isBannerVisible : true,
      news: news || [],
      updatedAt: new Date().toISOString(),
      updatedBy: req.user.id
    };
    
    await db.collection('settings').doc('dashboard').set(settings, { merge: true });
    res.json(settings);
  } catch (error) {
    console.error('Dashboard settings update error:', error);
    res.status(500).json({ error: 'Nepodarilo sa aktualizovať nastavenia dashboardu.' });
  }
});

// Admin API
app.get('/api/admin/users', authenticateToken, requireAdmin, async (req: any, res: any) => {
  try {
    const db = await getDb();
    const usersSnapshot = await db.collection('users').get();
    const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(users);
  } catch (error) {
    console.error('Admin users fetch error:', error);
    res.status(500).json({ error: 'Nepodarilo sa načítať užívateľov.' });
  }
});

app.patch('/api/admin/users/:uid', authenticateToken, requireAdmin, async (req: any, res: any) => {
  try {
    const db = await getDb();
    const { uid } = req.params;
    const updateData = req.body;
    
    // Prevent self-role-downgrade for safety
    if (uid === req.user.id && updateData.role && updateData.role !== 'super_admin') {
      return res.status(400).json({ error: 'Nemôžete si sami zmeniť rolu super admina.' });
    }
    
    await db.collection('users').doc(uid).update(updateData);
    res.json({ success: true });
  } catch (error) {
    console.error('Admin user update error:', error);
    res.status(500).json({ error: 'Nepodarilo sa aktualizovať užívateľa.' });
  }
});

app.delete('/api/admin/users/:uid', authenticateToken, requireAdmin, async (req: any, res: any) => {
  try {
    const db = await getDb();
    const { uid } = req.params;
    
    if (uid === req.user.id) {
      return res.status(400).json({ error: 'Nemôžete vymazať sami seba.' });
    }
    
    await db.collection('users').doc(uid).delete();
    res.json({ success: true });
  } catch (error) {
    console.error('Admin user delete error:', error);
    res.status(500).json({ error: 'Nepodarilo sa vymazať užívateľa.' });
  }
});

app.get('/api/admin/audit-logs', authenticateToken, requireAdmin, async (req: any, res: any) => {
  try {
    const db = await getDb();
    const logsSnapshot = await db.collection('audit_logs').orderBy('timestamp', 'desc').limit(100).get();
    const logs = logsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(logs);
  } catch (error) {
    console.error('Admin audit logs fetch error:', error);
    res.status(500).json({ error: 'Nepodarilo sa načítať audit logy.' });
  }
});

// Clients API
app.get('/api/clients', authenticateToken, requireFeature('clients'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const snapshot = await db.collection('clients').where('user_id', '==', req.user.id).get();
    res.json(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.post('/api/clients', authenticateToken, requireFeature('clients'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const clientData = { ...req.body, user_id: req.user.id };
    const docRef = await db.collection('clients').add(clientData);
    res.json({ id: docRef.id, ...clientData });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/clients/:id', authenticateToken, requireFeature('clients'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const docRef = db.collection('clients').doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: 'Klient nebol nájdený' });
    if (doc.data()?.user_id !== req.user.id) return res.status(403).json({ error: 'Prístup odmietnutý. Záznam vám nepatrí.' });

    await docRef.update(req.body);
    res.json({ success: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/clients/:id', authenticateToken, requireFeature('clients'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const docRef = db.collection('clients').doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: 'Klient nebol nájdený' });
    if (doc.data()?.user_id !== req.user.id) return res.status(403).json({ error: 'Prístup odmietnutý. Záznam vám nepatrí.' });

    await docRef.delete();
    res.json({ success: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Projects API
app.get('/api/projects', authenticateToken, requireFeature('projects'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const projectsSnapshot = await db.collection('projects').where('user_id', '==', req.user.id).get();
    const projects = projectsSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));

    const clientsSnapshot = await db.collection('clients').where('user_id', '==', req.user.id).get();
    const clientsMap = new Map(clientsSnapshot.docs.map(d => [d.id, d.data().name]));

    const enrichedProjects = projects.map((p: any) => ({
      ...p,
      client_name: clientsMap.get(String(p.client_id)) || 'Unknown Client'
    }));

    res.json(enrichedProjects);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.post('/api/projects', authenticateToken, requireFeature('projects'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const projectData = { ...req.body, user_id: req.user.id, created_at: new Date().toISOString() };
    const docRef = await db.collection('projects').add(projectData);
    res.json({ id: docRef.id, ...projectData });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/projects/:id', authenticateToken, requireFeature('projects'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const docRef = db.collection('projects').doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: 'Projekt nebol nájdený' });
    if (doc.data()?.user_id !== req.user.id) return res.status(403).json({ error: 'Prístup odmietnutý. Záznam vám nepatrí.' });

    await docRef.update(req.body);
    res.json({ success: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/projects/:id', authenticateToken, requireFeature('projects'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const docRef = db.collection('projects').doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: 'Projekt nebol nájdený' });
    if (doc.data()?.user_id !== req.user.id) return res.status(403).json({ error: 'Prístup odmietnutý. Záznam vám nepatrí.' });

    await docRef.delete();
    res.json({ success: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Time Entries API
app.get('/api/entries', authenticateToken, requireFeature('timer'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    let query = db.collection('time_entries').where('user_id', '==', req.user.id);
    if (req.query.project_id) {
      query = query.where('project_id', '==', req.query.project_id);
    }
    const snapshot = await query.get();
    const entries = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

    // Enrich entries with project and client info
    const projectsSnapshot = await db.collection('projects').where('user_id', '==', req.user.id).get();
    const projectsMap = new Map(projectsSnapshot.docs.map(d => [d.id, { id: d.id, ...d.data() } as any]));
    
    const clientsSnapshot = await db.collection('clients').where('user_id', '==', req.user.id).get();
    const clientsMap = new Map(clientsSnapshot.docs.map(d => [d.id, { id: d.id, ...d.data() } as any]));

    const enrichedEntries = entries.map((e: any) => {
      const project = projectsMap.get(String(e.project_id)) as any;
      const client = project ? clientsMap.get(String(project.client_id)) as any : null;
      
      // Calculate duration and amount if not present
      let duration_minutes = e.duration_minutes;
      let amount_eur = e.amount_eur;
      
      if (e.start_time && e.end_time && !duration_minutes) {
        const start = new Date(e.start_time);
        const end = new Date(e.end_time);
        duration_minutes = Math.round((end.getTime() - start.getTime()) / (1000 * 60));
      }
      
      if (duration_minutes && !amount_eur && project) {
        if (project.billing_type === 'hourly') {
          amount_eur = (duration_minutes / 60) * (project.hourly_rate || 0);
        } else {
          // For fixed price, we might want to show a portion or just the total
          // For simplicity, let's say it's 0 or handled elsewhere
          amount_eur = 0; 
        }
      }

      return {
        ...e,
        project_name: project?.name || 'Unknown Project',
        project_color: project?.color || '#cbd5e1',
        client_name: client?.name || 'Unknown Client',
        hourly_rate: project?.hourly_rate || 0,
        duration_minutes,
        amount_eur: amount_eur ? Number(amount_eur.toFixed(2)) : 0
      };
    });

    // Sort in memory
    enrichedEntries.sort((a: any, b: any) => {
      const timeA = new Date(a.start_time).getTime();
      const timeB = new Date(b.start_time).getTime();
      return timeB - timeA;
    });

    res.json(enrichedEntries);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.post('/api/entries', authenticateToken, requireFeature('timer'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const entryData = { ...req.body, user_id: req.user.id, created_at: new Date().toISOString() };
    const docRef = await db.collection('time_entries').add(entryData);
    res.json({ id: docRef.id, ...entryData });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.patch('/api/entries/:id', authenticateToken, requireFeature('timer'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const docRef = db.collection('time_entries').doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: 'Záznam nebol nájdený' });
    if (doc.data()?.user_id !== req.user.id) return res.status(403).json({ error: 'Prístup odmietnutý. Záznam vám nepatrí.' });

    await docRef.update(req.body);
    res.json({ success: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/entries/:id', authenticateToken, requireFeature('timer'), checkDb, async (req: any, res) => {
  const db = await getDb();
  try {
    const docRef = db.collection('time_entries').doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: 'Záznam nebol nájdený' });
    if (doc.data()?.user_id !== req.user.id) return res.status(403).json({ error: 'Prístup odmietnutý. Záznam vám nepatrí.' });

    await docRef.delete();
    res.json({ success: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.get('/api/reports/summary', authenticateToken, requireFeature('reports'), checkDb, async (req: any, res) => {
  const { start, end, client_id } = req.query;
  const db = await getDb();
  try {
    let query = db.collection('time_entries')
      .where('user_id', '==', req.user.id);
    
    const snapshot = await query.get();
    let entries = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

    // Filter by date in memory
    entries = entries.filter((e: any) => {
      const entryDate = e.start_time.split('T')[0];
      return entryDate >= start && entryDate <= end;
    });

    // Enrich entries
    const projectsSnapshot = await db.collection('projects').where('user_id', '==', req.user.id).get();
    const allProjects = projectsSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as any));
    const projectsMap = new Map(allProjects.map(p => [p.id, p]));
    
    const clientsSnapshot = await db.collection('clients').where('user_id', '==', req.user.id).get();
    const clientsMap = new Map(clientsSnapshot.docs.map(d => [d.id, { id: d.id, ...d.data() } as any]));

    const enrichedEntries = entries.map((e: any) => {
      const project = projectsMap.get(String(e.project_id)) as any;
      const client = project ? clientsMap.get(String(project.client_id)) as any : null;
      
      const startD = new Date(e.start_time);
      const endD = e.end_time ? new Date(e.end_time) : new Date();
      const calculatedMinutes = Math.round((endD.getTime() - startD.getTime()) / (1000 * 60));
      
      // Prefer manually edited duration_minutes if it exists
      const minutes = e.duration_minutes !== undefined && e.duration_minutes !== null ? e.duration_minutes : calculatedMinutes;
      
      let earnings = 0;
      if (e.amount_eur !== undefined && e.amount_eur !== null) {
        // Prefer manually edited amount_eur
        earnings = e.amount_eur;
      } else if (project?.billing_type === 'hourly') {
        earnings = (minutes / 60) * (project.hourly_rate || 0);
      }

      return {
        ...e,
        project_name: project?.name || 'Unknown Project',
        client_name: client?.name || 'Unknown Client',
        client_id: project?.client_id,
        project_status: project?.status || 'active',
        project_user_id: project?.user_id,
        project_created_at: project?.created_at,
        billing_type: project?.billing_type,
        fixed_price: project?.fixed_price,
        minutes,
        earnings,
        date: e.start_time.split('T')[0]
      };
    });

    let filteredEntries = enrichedEntries;
    if (client_id) {
      filteredEntries = enrichedEntries.filter(e => e.client_id == client_id);
    }

    // Fetch user info for project creator
    const userDoc = await db.collection('users').doc(req.user.id).get();
    const userName = userDoc.exists ? userDoc.data()?.name : 'Unknown User';

    // Filter projects created in range
    const projectsCreatedInRange = allProjects.filter((p: any) => {
      if (!p.created_at) return false;
      const createdDate = p.created_at.split('T')[0];
      const isWithinRange = createdDate >= start && createdDate <= end;
      const matchesClient = !client_id || p.client_id == client_id;
      return isWithinRange && matchesClient;
    });

    // Prepare summary for Reports.tsx
    const breakdownMap = new Map();

    // 1. Add projects created in range (even with 0 minutes)
    projectsCreatedInRange.forEach((p: any) => {
      const client = clientsMap.get(String(p.client_id)) as any;
      breakdownMap.set(p.id, {
        project_id: p.id,
        name: p.name,
        client_name: client?.name || 'Unknown Client',
        created_by: userName,
        minutes: 0,
        earnings: p.billing_type === 'fixed' ? (p.fixed_price || 0) : 0,
        status: p.status || 'active',
        billing_type: p.billing_type,
        fixed_price: p.fixed_price,
        created_at: p.created_at
      });
    });

    // 2. Aggregate time entry data
    filteredEntries.forEach((e: any) => {
      const existing = breakdownMap.get(e.project_id) || { 
        project_id: e.project_id, 
        name: e.project_name, 
        client_name: e.client_name,
        created_by: userName,
        minutes: 0, 
        earnings: 0,
        status: e.project_status || 'active',
        billing_type: e.billing_type,
        fixed_price: e.fixed_price,
        created_at: e.project_created_at
      };
      
      existing.minutes += e.minutes;
      
      if (e.billing_type === 'hourly') {
        existing.earnings += e.earnings;
      } else if (e.billing_type === 'fixed') {
        existing.earnings = e.fixed_price || 0;
      }
      
      breakdownMap.set(e.project_id, existing);
    });

    const projectBreakdown = Array.from(breakdownMap.values());

    const totalEarnings = projectBreakdown.reduce((acc: number, p: any) => acc + p.earnings, 0);

    res.json({
      projectBreakdown,
      dailyActivity: filteredEntries.map(e => ({
        date: e.date,
        project_id: e.project_id,
        project_name: e.project_name,
        minutes: e.minutes
      })),
      summary: {
        total_minutes: filteredEntries.reduce((acc, e) => acc + e.minutes, 0),
        total_earnings: totalEarnings
      }
    });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Company Search API (RÚZ)
app.get('/api/company/search', authenticateToken, async (req: any, res: any) => {
  const ico = req.query.ico;
  if (!ico || typeof ico !== 'string') {
    return res.status(400).json({ error: 'IČO is required' });
  }

  try {
    // RÚZ API often blocks requests without a proper User-Agent (returns 403)
    const fetchOptions = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'application/json'
      }
    };

    // 1. Get the ID from the list
    const listResponse = await fetch(`https://www.registeruz.sk/cruz-public/api/uctovne-jednotky?ico=${encodeURIComponent(ico)}`, fetchOptions);
    if (!listResponse.ok) {
      console.error(`RÚZ API List Error: ${listResponse.status} ${listResponse.statusText}`);
      return res.status(listResponse.status).json({ error: 'Failed to fetch from RÚZ API' });
    }
    const listData = await listResponse.json();
    
    if (!listData.id || listData.id.length === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }

    const companyId = listData.id[0];

    // 2. Get the details using the ID
    const detailResponse = await fetch(`https://www.registeruz.sk/cruz-public/api/uctovna-jednotka?id=${companyId}`, fetchOptions);
    if (!detailResponse.ok) {
      console.error(`RÚZ API Detail Error: ${detailResponse.status} ${detailResponse.statusText}`);
      return res.status(detailResponse.status).json({ error: 'Failed to fetch company details' });
    }
    const detailData = await detailResponse.json();

    // 3. Map the fields
    const companyInfo = {
      name: detailData.nazovUJ || detailData.name || '',
      ico: detailData.ico || '',
      dic: detailData.dic || '',
      street: detailData.ulica || '',
      zip: detailData.psc || '',
      city: detailData.mesto || ''
    };

    res.json(companyInfo);
  } catch (error: any) {
    console.error('Error fetching company data:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// --- START SERVER ---

async function startServer() {
  console.log("Starting server process...");

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api')) return res.status(404).json({ error: 'Not found' });
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Lazy load Vite only in dev mode
    console.log("Initializing Vite middleware...");
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
      console.log("Vite middleware initialized.");
    } catch (e) {
      console.error("Failed to initialize Vite middleware:", e);
    }
  }

  // Global error handler (Error 500)
  app.use((err: any, req: any, res: any, next: any) => {
    // 1. Logovanie pre vývojárov (interný log servera)
    console.error(`[ERROR 500] ${new Date().toISOString()} - ${req.method} ${req.url}`);
    console.error(err.stack || err);

    // 2. Bezpečná odpoveď pre klienta (žiadny stack trace ani detaily DB)
    res.status(500).json({ 
      error: "Ospravedlňujeme sa, niečo sa pokazilo. Naši technici už na tom pracujú." 
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

// Catch any errors during startup
startServer().catch(err => {
  console.error("CRITICAL: Server failed to start:", err);
  process.exit(1);
});

export default app;
