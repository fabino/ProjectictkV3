export interface Workspace {
  id: string;
  name: string;
  owner_id: string;
  created_at: string;
}

export type UserRole = 'super_admin' | 'content_admin' | 'user' | 'viewer';
export type UserStatus = 'active' | 'inactive' | 'pending';

export interface User {
  uid: string;
  email: string;
  name: string;
  company_name?: string;
  job_position?: string;
  logo_url?: string;
  theme_color?: string;
  ico?: string;
  dic?: string;
  address?: string;
  street?: string;
  zip?: string;
  city?: string;
  phone?: string;
  notifications_enabled?: number;
  notification_interval?: number;
  terms_accepted?: boolean;
  role?: UserRole;
  status?: UserStatus;
  is_banned?: boolean;
  last_login?: string;
  last_logout?: string;
  plan?: 'free' | 'pro';
  stripe_customer_id?: string | null;
  subscription_status?: 'active' | 'past_due' | 'canceled' | 'incomplete';
  created_at?: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_email: string;
  action: 'login' | 'logout' | 'update_user' | 'delete_user' | 'ban_user' | 'role_change';
  details?: string;
  timestamp: string;
}

export interface Client {
  id: string;
  user_id: string;
  name: string;
  email?: string;
  phone?: string;
  ico?: string;
  dic?: string;
  address?: string;
}

export interface TeamMember {
  userId: string;
  email: string;
  canMoveCards: boolean;
}

export interface Project {
  id: string;
  user_id: string;
  client_id: string;
  client_name?: string;
  name: string;
  type: 'private' | 'team';
  billing_type: 'hourly' | 'fixed';
  hourly_rate?: number;
  fixed_price?: number;
  color: string;
  status: 'active' | 'archived' | 'finished' | 'invoiced';
  start_date?: string;
  end_date?: string;
  deadline?: string;
  priority?: 'low' | 'medium' | 'high';
  created_at: string;
  team?: TeamMember[];
  team_uids?: string[];
}

export interface TimeEntry {
  id: string;
  project_id: string;
  user_id: string;
  user_name?: string;
  project_name?: string;
  project_color?: string;
  client_name?: string;
  description: string;
  start_time: string;
  end_time?: string;
  duration_minutes?: number;
  billable: boolean;
  hourly_rate: number;
  amount_eur?: number;
  created_at: string;
}
