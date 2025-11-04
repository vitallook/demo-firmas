"use client";

import { useAccount } from "wagmi";
import { useShallow } from "zustand/shallow";
import { CheckBase } from "@/steps/base";
import type { BaseCheck } from "@/steps/types";
import { useDemoSteps } from "@/stores/demo";
import { Button } from "@/ui/button";
import { CardContent, CardFooter } from "@/ui/card";
import { WalletButton } from "@/web3/wallet-button";

export function Step1() {
  const { isConnected } = useAccount();

  const nextStep = useDemoSteps(useShallow((state) => state.nextStep));

  return (
    <>
      <CardContent className="h-10">
        <WalletButton />
      </CardContent>
      <CardFooter className="w-full">
        <Button
          type="button"
          className="w-full"
          disabled={!isConnected}
          onClick={nextStep}
        >
          Siguiente
        </Button>
      </CardFooter>
    </>
  );
}

export function Step1Check({
  step: { title, description },
  index,
  totalSteps,
}: BaseCheck) {
  const { isConnecting, isReconnecting } = useAccount();

  return (
    <CheckBase
      loading={isConnecting && !isReconnecting}
      {...{ title, description, index, totalSteps }}
    />
  );
}
