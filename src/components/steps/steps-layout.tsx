import { Fragment } from "react";
import { Step1, Step1Check } from "@/steps/step1";
import { Step2, Step2Check } from "@/steps/step2";
import { Step3, Step3Check } from "@/steps/step3";
import { Step4, Step4Check } from "@/steps/step4";
import type { Step } from "@/steps/types";
import { Card, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { StepperContent, StepperNav, StepperPanel } from "@/ui/stepper";

const steps = [
  {
    id: 1,
    title: "Conecta tu billetera",
    description: "Se abre el menú de conexión para billeteras.",
    cardTitle: "Elige una billetera y conéctate",
    cardDesc: "Hay varios proveedores, selecciona uno instalado.",
    content: Step1,
    check: Step1Check,
  },
  {
    id: 2,
    title: "Elige un mensaje a firmar",
    description: "El mensaje se firmará digitalmente.",
    cardTitle: "Escribe un mensaje para firmar",
    cardDesc: "El mensaje se firmará con tu billetera.",
    content: Step2,
    check: Step2Check,
  },
  {
    id: 3,
    title: "Publica el mensaje en la blockchain",
    description: "Emite una transacción la firma y mensaje.",
    cardTitle: "Deja registro en la blockchain",
    cardDesc:
      "Una vez confirmada, la transacción contendrá el mensaje y su firma permanentemente",
    content: Step3,
    check: Step3Check,
  },
  {
    id: 4,
    title: "Comparte la firma y transacción",
    description: "Obtén un enlace para compartir.",
    cardTitle: "Comparte la transacción con el mundo",
    cardDesc:
      "Con un simple enlace, muestra esta transacción con propósito de verificar tu identidad.",
    content: Step4,
    check: Step4Check,
  },
] satisfies Step[];

export default function StepsLayout() {
  return (
    <>
      <StepperNav className="h-min max-h-min lg:w-2/5 lg:min-w-96">
        {steps.map((step, index) => (
          <Fragment key={step.id}>
            {step.check({ step, index, totalSteps: steps.length })}
          </Fragment>
        ))}
      </StepperNav>

      <StepperPanel className="w-full lg:w-3/5">
        {steps.map((step, index) => (
          <StepperContent key={step.id} value={index + 1}>
            <Card className="w-full">
              <CardHeader>
                <CardTitle>{step.cardTitle}</CardTitle>
                <CardDescription>{step.cardDesc}</CardDescription>
              </CardHeader>
              {step.content()}
            </Card>
          </StepperContent>
        ))}
      </StepperPanel>
    </>
  );
}
