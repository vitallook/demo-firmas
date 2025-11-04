"use server";

import { type Address, isAddress } from "viem";
import type {
  EtherscanResponse,
  MinTransaction,
  ServerResponse,
} from "@/server/types";

/**
 * Obtén las últimas 3 transacciones de una dirección usando la API de Etherscan.
 * @param address La dirección a comprobar.
 * @returns La lista de transacciones o el mensaje de error.
 */
export default async function getLatestTransactionsMin(
  address: Address,
  chainId: number,
): Promise<ServerResponse<MinTransaction[]>> {
  if (!isAddress(address, { strict: true }))
    return {
      status: "error",
      message: "Dirección de Ethereum no válida",
    };

  try {
    const txs = await fetch(
      `https://api.etherscan.io/v2/api?apikey=${process.env.ETHERSCAN_API_KEY}&chainid=${chainId}&module=account&action=txlist&address=${address}&sort=desc`,
    ).then((r) => r.json() as Promise<EtherscanResponse>);

    if (txs.message === "NOTOK") {
      return {
        status: "error",
        message: `Error en Etherscan: ${txs.result}`,
      };
    }

    // Obtén las últimas 3 transacciones enviadas.
    const filtered = txs?.result
      .filter((tx) => tx.from.toLowerCase() === address.toLowerCase())
      .slice(0, 3)
      .map(({ hash, confirmations, timeStamp }) => ({
        hash,
        confirmations,
        // Convierte a Unix MS.
        timeStamp: (+timeStamp || 0) * 1000,
      }));

    return {
      status: "ok",
      result: filtered,
    };
  } catch (err) {
    return {
      status: "error",
      message: `Error de petición: ${JSON.stringify(err)}`,
    };
  }
}
