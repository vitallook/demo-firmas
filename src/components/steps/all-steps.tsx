"use client";

import { CheckIcon } from "lucide-react";
import useOnDisconnect from "@/hooks/use-on-disconnect";
import StepsLayout from "@/steps/steps-layout";
import { useDemoSteps } from "@/stores/demo";
import { Spinner } from "@/ui/spinner";
import { Stepper } from "@/ui/stepper";

export function DemoSteps() {
  const step = useDemoSteps((state) => state.step);

  useOnDisconnect();

  return (
    <div className="flex w-full max-w-lg lg:max-w-full">
      <Stepper
        className="flex flex-col gap-10 lg:flex-row"
        value={step}
        orientation="vertical"
        indicators={{
          completed: <CheckIcon size={16} />,
          loading: <Spinner />,
        }}
      >
        <StepsLayout />
      </Stepper>
    </div>
  );
}
