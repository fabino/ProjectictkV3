import React, { useState, useEffect } from 'react';
import { 
  doc, 
  updateDoc, 
  arrayUnion, 
  arrayRemove, 
  onSnapshot, 
  collection, 
  query, 
  where, 
  getDocs 
} from 'firebase/firestore';
import { db } from '../firebase';
import { Project, TeamMember, User } from '../types';
import { 
  UserPlus, 
  Trash2, 
  Shield, 
  ShieldAlert, 
  Mail, 
  Loader2, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProjectTeamManagerProps {
  projectId: string;
}

export const ProjectTeamManager: React.FC<ProjectTeamManagerProps> = ({ projectId }) => {
  const [project, setProject] = useState<Project | null>(null);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'projects', projectId), (docSnap) => {
      if (docSnap.exists()) {
        setProject({ id: docSnap.id, ...docSnap.data() } as Project);
      }
    });
    return () => unsub();
  }, [projectId]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // 1. Find user by email
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email.trim().toLowerCase()));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        throw new Error('Používateľ s týmto e-mailom sa nenašiel.');
      }

      const userDoc = querySnapshot.docs[0];
      const userData = userDoc.data() as User;
      const userId = userDoc.id;

      // 2. Check if already in team
      if (project?.team?.some(member => member.userId === userId)) {
        throw new Error('Tento používateľ už je členom tímu.');
      }

      // 3. Add to team
      const newMember: TeamMember = {
        userId,
        email: userData.email,
        canMoveCards: false
      };

      await updateDoc(doc(db, 'projects', projectId), {
        team: arrayUnion(newMember),
        team_uids: arrayUnion(userId)
      });

      setEmail('');
      setSuccess('Člen bol úspešne pridaný do tímu.');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Nepodarilo sa pridať člena.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRights = async (member: TeamMember) => {
    if (!project) return;

    try {
      const updatedTeam = project.team?.map(m => 
        m.userId === member.userId 
          ? { ...m, canMoveCards: !m.canMoveCards } 
          : m
      ) || [];

      await updateDoc(doc(db, 'projects', projectId), {
        team: updatedTeam
      });
    } catch (err) {
      console.error('Error updating rights:', err);
      setError('Nepodarilo sa aktualizovať práva.');
    }
  };

  const handleRemoveMember = async (member: TeamMember) => {
    if (!project) return;

    try {
      await updateDoc(doc(db, 'projects', projectId), {
        team: arrayRemove(member),
        team_uids: arrayRemove(member.userId)
      });
    } catch (err) {
      console.error('Error removing member:', err);
      setError('Nepodarilo sa odstrániť člena.');
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
      <div className="p-8 border-b border-zinc-800 bg-zinc-900/50">
        <h3 className="text-xl font-black uppercase tracking-widest text-white mb-2">Správa tímu</h3>
        <p className="text-zinc-500 text-sm">Spravujte členov tímu a ich oprávnenia v rámci projektu.</p>
      </div>

      <div className="p-8">
        {/* Add Member Form */}
        <form onSubmit={handleAddMember} className="mb-10">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-mail používateľa..."
                className="w-full pl-12 pr-4 py-4 bg-zinc-800 border border-zinc-700 rounded-2xl text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-orange-500 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-orange-600 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 min-w-[160px]"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  Pridať
                </>
              )}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400 text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                {error}
              </motion.div>
            )}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-3 text-green-400 text-sm"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {success}
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        {/* Team List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-4 mb-4">
            <span className="text-xs font-black uppercase tracking-widest text-zinc-500">Člen tímu</span>
            <span className="text-xs font-black uppercase tracking-widest text-zinc-500">Práva (Kanban)</span>
          </div>

          <AnimatePresence initial={false}>
            {project?.team && project.team.length > 0 ? (
              project.team.map((member) => (
                <motion.div
                  key={member.userId}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="group flex items-center justify-between p-4 bg-zinc-800/30 border border-zinc-800 rounded-2xl hover:border-zinc-700 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-400 font-bold uppercase">
                      {member.email.charAt(0)}
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm">{member.email}</div>
                      <div className="text-zinc-500 text-xs">ID: {member.userId.slice(0, 8)}...</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${member.canMoveCards ? 'text-orange-500' : 'text-zinc-600'}`}>
                        {member.canMoveCards ? 'Povolené' : 'Zakázané'}
                      </span>
                      <button
                        onClick={() => handleToggleRights(member)}
                        className={`relative w-12 h-6 rounded-full transition-all duration-300 focus:outline-none ${
                          member.canMoveCards ? 'bg-orange-500' : 'bg-zinc-700'
                        }`}
                      >
                        <div
                          className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 shadow-sm ${
                            member.canMoveCards ? 'translate-x-6' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <button
                      onClick={() => handleRemoveMember(member)}
                      className="p-2 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                      title="Odstrániť z tímu"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-12 bg-zinc-800/20 border border-dashed border-zinc-800 rounded-3xl">
                <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserPlus className="w-8 h-8 text-zinc-600" />
                </div>
                <p className="text-zinc-500 font-medium">Zatiaľ žiadni členovia tímu.</p>
                <p className="text-zinc-600 text-sm mt-1">Pridajte prvého člena pomocou e-mailu vyššie.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="p-6 bg-zinc-800/30 border-t border-zinc-800 flex items-center gap-3">
        <Shield className="w-4 h-4 text-orange-500" />
        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
          Iba manažér projektu môže spravovať členov a ich oprávnenia.
        </p>
      </div>
    </div>
  );
};
