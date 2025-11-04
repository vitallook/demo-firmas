import type { Address, Hash } from "viem";
import { create } from "zustand";

type DemoProps = {
  direccion: Address;
  mensaje: string;
  firma: string;
};

type DemoState = {
  step: number;
  reset: () => void;
  prevStep: () => void;
  nextStep: () => void;
  hash?: Hash;
  setHash: (hash: Hash) => void;
  isTxPending: boolean;
  setIsTxPending: (isTxPending: boolean) => void;
  demo?: DemoProps;
  setDemoProps: (demo: DemoProps) => void;
  isSigning: boolean;
  setIsSigning: (isSigning: boolean) => void;
};

export const useDemoSteps = create<DemoState>((set, _, store) => ({
  step: 1,
  reset: () => set(store.getInitialState()),
  prevStep: () => set((state) => ({ step: state.step - 1 })),
  nextStep: () => set((state) => ({ step: state.step + 1 })),
  setHash: (hash) => set({ hash }),
  isTxPending: false,
  setIsTxPending: (isTxPending) => set({ isTxPending }),
  setDemoProps: (demo) => set({ demo }),
  isSigning: false,
  setIsSigning: (isSigning) => set({ isSigning }),
}));
