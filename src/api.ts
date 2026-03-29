import { AuditLog, Client, Project, TimeEntry, User } from './types';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (res: Response) => {
  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ospravedlňujeme sa, niečo sa pokazilo. Naši technici už na tom pracujú.');
    return data;
  }
  
  // Log the raw error internally for developers
  const text = await res.text();
  console.error('[API Error] Non-JSON response:', text);
  
  // Throw safe generic error to the client
  throw new Error('Ospravedlňujeme sa, niečo sa pokazilo. Naši technici už na tom pracujú.');
};

export const api = {
  getClients: async (): Promise<Client[]> => {
    const res = await fetch('/api/clients', { headers: getHeaders() });
    return handleResponse(res);
  },
  createClient: async (data: Partial<Client>): Promise<Client> => {
    const res = await fetch('/api/clients', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  updateClient: async (id: string | number, data: Partial<Client>): Promise<void> => {
    const res = await fetch(`/api/clients/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await handleResponse(res);
  },
  deleteClient: async (id: string | number): Promise<void> => {
    const res = await fetch(`/api/clients/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await handleResponse(res);
  },
  getCompanyByIco: async (ico: string): Promise<any> => {
    const API_URL = `https://api.statistics.sk/rpo/v1/search?identifier=${encodeURIComponent(ico)}`; 
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Nepodarilo sa načítať údaje z registra.');
    }

    const data = await response.json();
    
    if (!data.results || data.results.length === 0) {
      throw new Error('Spoločnosť s týmto IČO sa nenašla.');
    }

    return data.results[0];
  },
  getProjects: async (): Promise<Project[]> => {
    const res = await fetch('/api/projects', { headers: getHeaders() });
    return handleResponse(res);
  },
  createProject: async (data: Partial<Project>): Promise<Project> => {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  updateProject: async (id: string | number, data: Partial<Project>): Promise<void> => {
    const res = await fetch(`/api/projects/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await handleResponse(res);
  },
  deleteProject: async (id: string | number): Promise<void> => {
    const res = await fetch(`/api/projects/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await handleResponse(res);
  },
  updateProfile: async (data: Partial<User>): Promise<User> => {
    const res = await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return await handleResponse(res);
  },
  deleteAccount: async (): Promise<void> => {
    const res = await fetch('/api/auth/me', {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await handleResponse(res);
  },
  getEntries: async (params?: { project_id?: string | number }): Promise<TimeEntry[]> => {
    const url = new URL('/api/entries', window.location.origin);
    if (params?.project_id) url.searchParams.append('project_id', params.project_id.toString());
    const res = await fetch(url.toString(), { headers: getHeaders() });
    return handleResponse(res);
  },
  createEntry: async (data: Partial<TimeEntry>): Promise<TimeEntry> => {
    const res = await fetch('/api/entries', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  updateEntry: async (id: string | number, data: Partial<TimeEntry>): Promise<void> => {
    const res = await fetch(`/api/entries/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await handleResponse(res);
  },
  deleteEntry: async (id: string | number): Promise<void> => {
    const res = await fetch(`/api/entries/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await handleResponse(res);
  },
  getReportSummary: async (start: string, end: string, clientId?: string | number) => {
    const url = new URL('/api/reports/summary', window.location.origin);
    url.searchParams.append('start', start);
    url.searchParams.append('end', end);
    if (clientId) url.searchParams.append('client_id', clientId.toString());
    
    const res = await fetch(url.toString(), {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },
  getDashboardSettings: async () => {
    const res = await fetch('/api/dashboard-settings', { headers: getHeaders() });
    return handleResponse(res);
  },
  updateDashboardSettings: async (data: any) => {
    const res = await fetch('/api/dashboard-settings', {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },
  getUsers: async (): Promise<User[]> => {
    const res = await fetch('/api/admin/users', { headers: getHeaders() });
    return handleResponse(res);
  },
  updateUser: async (uid: string, data: Partial<User>): Promise<void> => {
    const res = await fetch(`/api/admin/users/${uid}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    await handleResponse(res);
  },
  deleteUser: async (uid: string): Promise<void> => {
    const res = await fetch(`/api/admin/users/${uid}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    await handleResponse(res);
  },
  getAuditLogs: async (): Promise<AuditLog[]> => {
    const res = await fetch('/api/admin/audit-logs', { headers: getHeaders() });
    return handleResponse(res);
  },
};
