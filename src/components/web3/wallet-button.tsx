"use client";

import { ConnectButton, useAddRecentTransaction } from "@rainbow-me/rainbowkit";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAccountEffect } from "wagmi";
import { cn } from "@/lib/utils";
import getLatestTransactionsMin from "@/server/getTransactions";
import type { MinTransaction } from "@/server/types";
import { Button } from "@/ui/button";

const dateFormatter = new Intl.DateTimeFormat("es-es", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

export const WalletButton = () => {
  const addRecentTransaction = useAddRecentTransaction();

  const [localTxs, setLocalTxs] = useState<MinTransaction[]>([]);

  function addLocalTxs(txs: MinTransaction[]) {
    for (const tx of txs) {
      addRecentTransaction({
        hash: tx.hash,
        confirmations: +tx?.confirmations || 1,
        description: `${dateFormatter.format(+tx.timeStamp)}`,
      });
    }
  }

  useEffect(() => {
    if (localTxs.length) {
      addLocalTxs(localTxs);
    }
  }, [localTxs]);

  useAccountEffect({
    onConnect({ isReconnected, address, chainId }) {
      if (!isReconnected) {
        toast.success("Billetera conectada");

        getLatestTransactionsMin(address, chainId).then((response) => {
          if (
            response?.status === "ok" &&
            response?.result &&
            Array.isArray(response.result)
          ) {
            setLocalTxs(response.result);
          }
        });
      }
    },
  });

  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openConnectModal,
        mounted,
        connectModalOpen,
      }) => {
        const connected = mounted && account && chain;

        return (
          <div
            {...(!mounted && {
              "aria-hidden": true,
            })}
            className={cn({
              "pointer-events-none select-none opacity-0": !mounted,
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <Button
                    onClick={openConnectModal}
                    type="button"
                    className="flex h-9 gap-1.5"
                  >
                    {connectModalOpen ? "Conectando..." : "Conectar billetera"}
                  </Button>
                );
              }

              return (
                <Button
                  type="button"
                  className="flex h-9 gap-1.5"
                  onClick={openAccountModal}
                >
                  <span className="flex items-center">
                    {chain.hasIcon && (
                      <div className="me-1 size-5 overflow-hidden rounded-full bg-white">
                        {chain.iconUrl && (
                          <Image
                            alt={chain.name ?? ""}
                            src="/ethereum.svg"
                            width={20}
                            height={20}
                          />
                        )}
                      </div>
                    )}
                  </span>

                  <span className="tracking-wide">{account.displayName}</span>
                </Button>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
};
