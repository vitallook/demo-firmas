import { CornerDownRightIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/ui/button";

export default function MainNotFound() {
  return (
    <div className="space-y-1">
      <p className="font-mono text-md tracking-wider sm:text-lg">
        404 No Encontrado
      </p>
      <div className="space-y-1.5">
        <h1 className="font-semibold text-3xl sm:text-4xl">
          Página no encontrada
        </h1>
        <p className="text-muted-foreground sm:text-lg">
          Revisa el enlace e inténtalo de nuevo.
        </p>
      </div>
      <Button variant="outline" size="lg" className="my-4" asChild>
        <Link href="/">
          <CornerDownRightIcon size={16} />
          Volver al inicio
        </Link>
      </Button>
    </div>
  );
}
