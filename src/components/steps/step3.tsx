"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  BadgeCheckIcon,
  BinaryIcon,
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  GlobeLockIcon,
  SquareChartGanttIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { type Hash, isHash, parseEther, toHex } from "viem";
import { waitForTransactionReceipt } from "viem/actions";
import {
  useAccount,
  usePrepareTransactionRequest,
  useSendTransaction,
} from "wagmi";
import * as z from "zod";
import { useShallow } from "zustand/shallow";
import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/utils";
import { CheckBase } from "@/steps/base";
import type { BaseCheck } from "@/steps/types";
import { useDemoSteps } from "@/stores/demo";
import { Button } from "@/ui/button";
import { CardContent, CardFooter } from "@/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/ui/input-group";
import { Spinner } from "@/ui/spinner";
import { config } from "@/web3/config";

const txSchema = z.object({
  mensajeYFirma: z.string().min(1, "No hay mensaje y firma aún."),
  hash: z.custom<Hash>(
    (hash) => isHash(hash as string),
    "El hash de la transacción no es válido.",
  ),
  confirmado: z
    .boolean()
    .refine((c) => c, "La transacción aún no se ha confirmado"),
});

export function Step3() {
  const { isConnected, chain } = useAccount();

  const demo = useDemoSteps((state) => state.demo);

  const [prevStep, nextStep, setHash, setIsSigning, setIsTxPending] =
    useDemoSteps(
      useShallow((state) => [
        state.prevStep,
        state.nextStep,
        state.setHash,
        state.setIsSigning,
        state.setIsTxPending,
      ]),
    );

  // Crea el mensaje final a confirmar
  const txMsg = useMemo(() => {
    if (!demo) return "";
    return `Mensaje:\n${demo.mensaje}\n\nFirma:\n${demo.firma}`;
  }, [demo?.mensaje, demo?.firma]);

  const txMsgInHex = useMemo(() => toHex(txMsg), [txMsg]);

  const [isHexView, setIsHexView] = useState(false);

  const form = useForm<z.infer<typeof txSchema>>({
    resolver: zodResolver(txSchema),
    defaultValues: {
      mensajeYFirma: "",
      hash: "" as Hash,
      confirmado: false,
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (txMsg) {
      form.setValue("mensajeYFirma", txMsg, { shouldValidate: true });
    }
  }, [txMsg]);

  const { isValid } = form.formState;

  const explorerBase =
    chain?.blockExplorers?.default.url || "https://etherscan.io";

  const currHash = form.watch("hash");

  const { data: preparedTx } = usePrepareTransactionRequest({
    chainId: chain?.id || 1,
    account: demo?.direccion,
    to: demo?.direccion,
    type: "eip1559",
    value: parseEther("0"),
    parameters: ["fees", "nonce"],
    data: toHex(txMsg),
  });

  const {
    sendTransaction,
    isPending: isTxSigning,
    isSuccess: isTxSuccess,
  } = useSendTransaction({
    mutation: {
      onError() {
        toast.error("Transacción no aceptada");
      },
      onSuccess(hash) {
        // Notifica que la transacción se envió.
        toast.success("Transacción enviada", { duration: 5_000 });

        form.setValue("hash", hash, { shouldValidate: true });

        setHash(hash);
        setIsTxPending(true);

        // Espera a la confirmación de la transacción.
        toast.promise(
          waitForTransactionReceipt(config.getClient(), {
            hash,
            confirmations: 1,
            pollingInterval: 1_000,
          }),
          {
            loading: "Esperando confirmación...",
            success: (data) => {
              form.setValue("confirmado", true, { shouldValidate: true });
              setIsTxPending(false);
              return `Transacción confirmada en bloque ${new Intl.NumberFormat("es-es").format(data.blockNumber)}`;
            },
            error: () => {
              setIsTxPending(false);
              return "Transacción fallida. Inténtalo de nuevo.";
            },
            // 11 s
            duration: 11_000,
          },
        );
      },
    },
  });

  useEffect(() => {
    setIsSigning(isTxSigning);
  }, [isTxSigning]);

  async function sendTx() {
    if (!preparedTx) return;
    sendTransaction(preparedTx);
  }

  async function onSubmit(_data: z.infer<typeof txSchema>) {
    nextStep();
  }

  return (
    <>
      <CardContent>
        <form id="tx-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="mensajeYFirma"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel
                    htmlFor="tx-form-desc"
                    className="justify-between"
                  >
                    Mensaje y firma
                    <div className="flex gap-4">
                      <CopyButton
                        copyValue={isHexView ? txMsgInHex : field.value}
                        className="flex w-min px-2"
                        size="icon-sm"
                      >
                        {(isCopied) => (
                          <span className="flex items-center gap-2 text-wrap">
                            {isCopied ? (
                              <>
                                <CheckIcon size={16} />
                                <span className="@max-[25rem]:hidden">
                                  Copiado
                                </span>
                              </>
                            ) : (
                              <>
                                <CopyIcon size={16} />
                                <span className="@max-[25rem]:hidden">
                                  Copiar
                                </span>
                              </>
                            )}
                          </span>
                        )}
                      </CopyButton>
                      {!isHexView ? (
                        <Button
                          size="sm"
                          type="button"
                          variant="outline"
                          onClick={() => setIsHexView(true)}
                          aria-label="Ver en hexadecimal"
                          title="Ver en hexadecimal"
                        >
                          <BinaryIcon size={16} />
                          <span className="@sm:block hidden">
                            Ver en hexadecimal
                          </span>
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          type="button"
                          variant="outline"
                          onClick={() => setIsHexView(false)}
                          aria-label="Ver en texto"
                          title="Ver en texto"
                        >
                          <SquareChartGanttIcon size={16} />
                          <span className="@3xs:block hidden">
                            Ver en texto
                          </span>
                        </Button>
                      )}
                    </div>
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupTextarea
                      {...field}
                      id="tx-form-desc"
                      title="Solo lectura"
                      aria-invalid={fieldState.invalid}
                      className={cn("min-h-24 resize-none font-mono", {
                        "tracking-widest": isHexView,
                      })}
                      readOnly
                      disabled
                      value={isHexView ? txMsgInHex : field.value}
                    />
                  </InputGroup>
                  <FieldDescription>
                    El texto que se publicará en la blockchain. Consta del
                    mensaje y firma anteriores.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="hash"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="hash-result" className="justify-between">
                    Hash de transacción
                    <Button
                      asChild
                      size="sm"
                      type="button"
                      variant="outline"
                      aria-disabled={!currHash}
                      className={cn({
                        "pointer-events-none opacity-50": !currHash,
                      })}
                    >
                      <Link
                        href={`${explorerBase}/tx/${currHash}`}
                        target="_blank"
                      >
                        <ExternalLinkIcon size={16} />
                        Ver
                        <span className="@max-xs:hidden"> transacción</span>
                      </Link>
                    </Button>
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupTextarea
                      {...field}
                      id="hash-result"
                      placeholder="No hay transacción"
                      aria-invalid={fieldState.invalid}
                      readOnly
                      className={cn("min-h-8 resize-none font-mono", {
                        italic: !field.value,
                        "select-text tracking-widest": !!field.value,
                      })}
                      value={
                        field.value
                          ? field.value
                              .slice(2)
                              .match(/.{1,5}/g)
                              ?.join(" ")
                          : ""
                      }
                    />
                    {!!currHash && (
                      <InputGroupAddon align="block-end" className="pt-0">
                        <CopyButton
                          copyValue={field.value}
                          className="flex w-full"
                          aria-label="Copiar hash"
                          title="Copiar hash"
                          size="icon-sm"
                        >
                          {(isCopied) => (
                            <span className="flex items-center gap-2 text-wrap">
                              {isCopied ? (
                                <>
                                  <CheckIcon size={16} />
                                  <span className="@max-[12rem]:hidden">
                                    Hash copiado
                                  </span>
                                  <span className="@max-[12rem]:block hidden">
                                    Copiado
                                  </span>
                                </>
                              ) : (
                                <>
                                  <CopyIcon size={16} />
                                  <span>
                                    Copiar
                                    <span className="@max-[12rem]:hidden">
                                      {" "}
                                      hash
                                    </span>
                                  </span>
                                </>
                              )}
                            </span>
                          )}
                        </CopyButton>
                      </InputGroupAddon>
                    )}
                  </InputGroup>

                  <FieldDescription>
                    Aquí aparecerá el hash de la transacción. Es la firma
                    generada al publicar el mensaje en la blockchain.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col space-y-2">
        <Button
          type="button"
          className="col-span-full text-wrap bg-emerald-800 hover:bg-emerald-800/90"
          disabled={
            !preparedTx || isTxSigning || isTxSuccess || !txMsg || !isConnected
          }
          onClick={sendTx}
        >
          {!isTxSuccess ? (
            isTxSigning ? (
              <>
                <Spinner className="max-[25rem]:hidden" />
                Firmando...
              </>
            ) : (
              <>
                <GlobeLockIcon size={16} className="max-[25rem]:hidden" />
                Publica el mensaje
              </>
            )
          ) : (
            <>
              <BadgeCheckIcon className="max-[25rem]:hidden" size={16} />
              Mensaje publicado
            </>
          )}
        </Button>

        <div className="col-span-full grid gap-2 lg:grid-flow-col">
          <Button
            type="button"
            className="order-2 lg:order-1"
            variant="outline"
            onClick={prevStep}
          >
            Anterior
          </Button>
          <Button
            type="submit"
            form="tx-form"
            className="order-1 lg:order-2"
            disabled={!isTxSuccess || !isValid || !isConnected}
          >
            Siguiente
          </Button>
        </div>
      </CardFooter>
    </>
  );
}

export function Step3Check({
  step: { title, description },
  index,
  totalSteps,
}: BaseCheck) {
  const [isSigning, isTxPending] = useDemoSteps(
    useShallow((state) => [state.isSigning, state.isTxPending]),
  );

  return (
    <CheckBase
      loading={isTxPending || isSigning}
      {...{ title, description, index, totalSteps }}
    />
  );
}
