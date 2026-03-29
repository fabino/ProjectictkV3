import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface DashboardNews {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success';
  date: string;
}

interface DashboardSettings {
  bannerImage: string | null;
  bannerLink: string | null;
  isBannerVisible: boolean;
  selectedAvatarId: number;
  news: DashboardNews[];
  globalPlan: 'free' | 'pro';
  theme: 'light' | 'dark';
  setBannerImage: (image: string | null) => void;
  setBannerLink: (link: string | null) => void;
  setBannerVisible: (visible: boolean) => void;
  setSelectedAvatarId: (id: number) => void;
  setNews: (news: DashboardNews[]) => void;
  setGlobalPlan: (plan: 'free' | 'pro') => void;
  setTheme: (theme: 'light' | 'dark') => void;
  addNews: (item: Omit<DashboardNews, 'id' | 'date'>) => void;
  removeNews: (id: string) => void;
}

export const useSettingsStore = create<DashboardSettings>()(
  persist(
    (set) => ({
      bannerImage: 'https://picsum.photos/seed/marketing/1200/400',
      bannerLink: null,
      isBannerVisible: true,
      selectedAvatarId: 1,
      globalPlan: 'free',
      theme: 'light',
      news: [
        {
          id: '1',
          title: 'Nová aktualizácia systému',
          content: 'Pridali sme nové funkcie pre lepšiu správu vašich projektov a úloh.',
          type: 'info',
          date: '2024-03-15',
        },
        {
          id: '2',
          title: 'Plánovaná údržba',
          content: 'Tento víkend prebehne plánovaná údržba serverov v čase od 02:00 do 04:00.',
          type: 'warning',
          date: '2024-03-18',
        },
      ],
      setBannerImage: (image) => set({ bannerImage: image }),
      setBannerLink: (link) => set({ bannerLink: link }),
      setBannerVisible: (visible) => set({ isBannerVisible: visible }),
      setSelectedAvatarId: (id) => set({ selectedAvatarId: id }),
      setNews: (news) => set({ news }),
      setGlobalPlan: (plan) => set({ globalPlan: plan }),
      setTheme: (theme) => set({ theme }),
      addNews: (item) => set((state) => ({
        news: [
          {
            ...item,
            id: Math.random().toString(36).substring(7),
            date: new Date().toISOString().split('T')[0],
          },
          ...state.news,
        ],
      })),
      removeNews: (id) => set((state) => ({
        news: state.news.filter((n) => n.id !== id),
      })),
    }),
    {
      name: 'dashboard-settings',
    }
  )
);
