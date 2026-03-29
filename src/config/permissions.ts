export type SubscriptionPlan = 'free' | 'pro';

export type Feature = 
  | 'dashboard'
  | 'timer' 
  | 'clients' 
  | 'projects' 
  | 'archive' 
  | 'reports' 
  | 'notifications' 
  | 'invoices'
  | 'kanban'
  | 'settings'
  | 'admin';

export const PLAN_FEATURES: Record<SubscriptionPlan, Feature[]> = {
  free: ['dashboard', 'timer', 'clients', 'projects', 'kanban', 'settings'],
  pro: ['dashboard', 'timer', 'clients', 'projects', 'archive', 'reports', 'notifications', 'invoices', 'kanban', 'settings'],
};

export const hasAccessToFeature = (plan: SubscriptionPlan | undefined, feature: Feature): boolean => {
  const activePlan = plan || 'free';
  return PLAN_FEATURES[activePlan]?.includes(feature) || false;
};
