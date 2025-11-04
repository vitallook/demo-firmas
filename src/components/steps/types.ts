import type { JSX } from "react";

export type BaseStep = {
  id: number;
  title: string;
  description: string;
  cardTitle: string;
  cardDesc: string;
};

export type BaseCheck = {
  step: Pick<BaseStep, "title" | "description">;
  index: number;
  totalSteps: number;
};

export type Step = BaseStep & {
  content: () => JSX.Element;
  check({ ...props }: BaseCheck): JSX.Element;
};
