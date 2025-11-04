"use client";

import type { Step } from "@/steps/types";
import {
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/ui/stepper";

type StepperBaseProps = {
  title: Step["title"];
  description: Step["description"];
  loading?: boolean;
  completed?: boolean;
  index: number;
  totalSteps: number;
};

export function CheckBase({
  title,
  description,
  loading,
  completed,
  index,
  totalSteps,
}: StepperBaseProps) {
  return (
    <StepperItem
      step={index + 1}
      loading={loading}
      completed={completed}
      className="relative not-last:flex-1 items-start"
    >
      <StepperTrigger className="items-start gap-2.5 pb-12 last:pb-0">
        <StepperIndicator className="data-[state=active]:bg-primary data-[state=completed]:bg-green-500 data-[state=active]:text-primary-foreground data-[state=completed]:text-white data-[state=inactive]:text-gray-500">
          {index + 1}
        </StepperIndicator>
        <div className="mt-0.5 text-start">
          <StepperTitle>{title}</StepperTitle>
          <StepperDescription>{description}</StepperDescription>
        </div>
      </StepperTrigger>
      {index < totalSteps - 1 && (
        <StepperSeparator className="-order-1 -translate-x-1/2 absolute inset-y-0 top-7 left-3 m-0 group-data-[orientation=vertical]/stepper-nav:h-[calc(100%-2rem)] group-data-[state=completed]/step:bg-green-500" />
      )}
    </StepperItem>
  );
}
