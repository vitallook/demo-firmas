import { DemoSteps } from "@/components/steps/all-steps";

export default function Home() {
  return (
    <>
      <div className="space-y-1.5">
        <h1 className="font-semibold text-3xl sm:text-4xl">
          Demostración práctica de firmas digitales
        </h1>
        <p className="text-muted-foreground sm:text-lg">
          Paso a paso, desde conexión hasta verificación de la firma generada.
        </p>
      </div>
      <DemoSteps />
    </>
  );
}
