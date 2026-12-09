import { create } from "zustand";

interface ContactModalState {
  open: boolean;
  show: () => void;
  hide: () => void;
}

/** Estado global do modal de contato: qualquer botão de chamada pode abri-lo. */
export const useContactModal = create<ContactModalState>((set) => ({
  open: false,
  show: () => set({ open: true }),
  hide: () => set({ open: false }),
}));
