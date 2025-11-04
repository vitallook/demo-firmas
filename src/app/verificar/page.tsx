import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type Hash, isHash } from "viem";
import * as z from "zod";
import { VerifyHashBlock } from "./verify";

/**
 * @returns Tasa de intercambio ETH/EUR
 */
async function getExchangeRates() {
  try {
    return await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=eur",
      { next: { revalidate: 60 } },
    ).then((r) => r.json().then((r) => +(r?.ethereum?.eur || 0)));
  } catch {
    return Promise.resolve(0);
  }
}

export const metadata: Metadata = {
  title: "Verificación | Firmas Digitales",
  description:
    "Verifica si una transacción contiene un mensaje y firma válidos.",
};

// Red principal: 1
// Testnet de Hoodie: 560048
const validChainIDSchema = z
  .enum(["1", "560048"])
  .transform((id) => Number(id));

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ hash?: Hash; chainId?: number }>;
}) {
  const { hash, chainId } = await searchParams;

  // Solo permite hashes válidos (32 bytes).
  if (!chainId || !hash || !isHash(hash)) {
    notFound();
  }

  // Valida que la ID de red esté soportada.
  const { success, data: parsedChainId } =
    await validChainIDSchema.safeParseAsync(chainId);

  if (!success) {
    notFound();
  }

  const eurRate = await getExchangeRates();

  return (
    <div className="w-full space-y-8">
      <div className="space-y-1.5">
        <h1 className="font-semibold text-3xl sm:text-4xl">
          Verificación de transacción
        </h1>
        <div>
          <p className="text-muted-foreground sm:text-lg">
            Comprueba el desglose de la transacción y su validez.
          </p>
          <p className="text-muted-foreground sm:text-lg">
            Las transacciones no iniciadas por la aplicación se marcarán como no
            verificadas.
          </p>
        </div>
      </div>
      <VerifyHashBlock
        uriHash={hash}
        eurRate={eurRate}
        uriChainId={parsedChainId}
      />
    </div>
  );
}
