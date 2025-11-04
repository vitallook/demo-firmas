import { toast } from "sonner";
import { useAccountEffect } from "wagmi";
import { useDemoSteps } from "@/stores/demo";

export default function useOnDisconnect() {
  const reset = useDemoSteps((state) => state.reset);

  useAccountEffect({
    onDisconnect() {
      toast.info("Billetera desconectada");
      reset();
    },
  });
}
