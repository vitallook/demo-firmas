export default function VerifyNotFound() {
  return (
    <div className="space-y-1">
      <p className="font-mono text-md tracking-wider sm:text-lg">
        404 No Encontrado
      </p>
      <div className="space-y-1.5">
        <h1 className="font-semibold text-3xl sm:text-4xl">
          Transacción inválida
        </h1>
        <p className="text-muted-foreground sm:text-lg">
          El hash o el ID de red no tiene(n) un formato correcto. Verifica el
          enlace e inténtalo de nuevo.
        </p>
      </div>
    </div>
  );
}
