import { create } from 'zustand';

interface PreConsultData {
  concern: string;
  duration: string;
  severity: number;
  medicines: string;
  allergies: string;
}

interface PreConsultStore {
  data: PreConsultData | null;
  setData: (data: PreConsultData) => void;
  clearData: () => void;
}

export const usePreConsultStore = create<PreConsultStore>((set) => ({
  data: null,
  setData: (data) => set({ data }),
  clearData: () => set({ data: null }),
}));
