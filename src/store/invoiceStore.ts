import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
  vat: number;
  linked_project_id?: string | number;
}

export interface Invoice {
  id: string;
  userId?: string;
  number: string;
  issueDate: string;
  dueDate: string;
  clientName: string;
  clientAddress: string;
  clientIco: string;
  clientDic: string;
  clientState?: string;
  constantSymbol?: string;
  variableSymbol?: string;
  paymentMethod?: string;
  items: InvoiceItem[];
  totalWithoutVat: number;
  totalVat: number;
  totalWithVat: number;
  status: 'draft' | 'issued' | 'paid';
}

export interface InvoiceSettings {
  template: string;
  bankName: string;
  iban: string;
  swift: string;
  variableSymbol: string;
  logoUrl: string;
  watermarkUrl: string;
  defaultVat: number;
  defaultDueDays: number;
}

export interface InvoiceProject {
  id: string;
  userId?: string;
  name: string;
  defaultPrice: number;
}

interface InvoiceState {
  invoices: Invoice[];
  settingsByUserId: Record<string, InvoiceSettings>;
  projects: InvoiceProject[];
  editingInvoice: Invoice | null;
  addInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  updateInvoice: (id: string, invoice: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  updateSettings: (userId: string, settings: Partial<InvoiceSettings>) => void;
  addProject: (project: Omit<InvoiceProject, 'id'>) => void;
  updateProject: (id: string, project: Partial<InvoiceProject>) => void;
  deleteProject: (id: string) => void;
  updateInvoiceStatus: (id: string, status: 'draft' | 'issued' | 'paid') => void;
  setEditingInvoice: (invoice: Invoice | null) => void;
}

export const defaultInvoiceSettings: InvoiceSettings = {
  template: 'modern',
  bankName: '',
  iban: '',
  swift: '',
  variableSymbol: '',
  logoUrl: '',
  watermarkUrl: '',
  defaultVat: 20,
  defaultDueDays: 14,
};

export const useInvoiceStore = create<InvoiceState>()(
  persist(
    (set) => ({
      invoices: [],
      editingInvoice: null,
      settingsByUserId: {},
      projects: [
        { id: '1', name: 'Konzultácia', defaultPrice: 50 },
        { id: '2', name: 'Vývoj softvéru', defaultPrice: 100 },
        { id: '3', name: 'Dizajn', defaultPrice: 80 },
      ],
      addInvoice: (invoice) =>
        set((state) => ({
          invoices: [...state.invoices, { ...invoice, id: uuidv4() }],
        })),
      updateInvoice: (id, invoice) =>
        set((state) => ({
          invoices: state.invoices.map((inv) =>
            inv.id === id ? { ...inv, ...invoice } : inv
          ),
        })),
      deleteInvoice: (id) =>
        set((state) => ({
          invoices: state.invoices.filter((inv) => inv.id !== id),
        })),
      updateInvoiceStatus: (id, status) =>
        set((state) => ({
          invoices: state.invoices.map((inv) =>
            inv.id === id ? { ...inv, status } : inv
          ),
        })),
      setEditingInvoice: (invoice) =>
        set(() => ({
          editingInvoice: invoice,
        })),
      updateSettings: (userId, settings) =>
        set((state) => ({
          settingsByUserId: {
            ...state.settingsByUserId,
            [userId]: {
              ...(state.settingsByUserId[userId] || defaultInvoiceSettings),
              ...settings
            }
          },
        })),
      addProject: (project) =>
        set((state) => ({
          projects: [...state.projects, { ...project, id: uuidv4() }],
        })),
      updateProject: (id, project) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id ? { ...p, ...project } : p
          ),
        })),
      deleteProject: (id) =>
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
        })),
    }),
    {
      name: 'invoice-storage',
      partialize: (state) => ({
        invoices: state.invoices,
        settingsByUserId: state.settingsByUserId,
        projects: state.projects,
      }),
    }
  )
);
