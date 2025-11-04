"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRightFromLineIcon,
  BadgeQuestionMarkIcon,
  BinaryIcon,
  BookOpenCheckIcon,
  CalendarIcon,
  CheckCircle2Icon,
  CheckIcon,
  CopyIcon,
  EuroIcon,
  ExternalLinkIcon,
  Grid2x2Icon,
  HandCoinsIcon,
  SquareChartGanttIcon,
  ThumbsDownIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  type Address,
  checksumAddress,
  formatEther,
  fromHex,
  type Hash,
  isAddress,
  isHash,
  isHex,
} from "viem";
import { useBlock, useTransaction, useVerifyMessage } from "wagmi";
import * as z from "zod";
import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/ui/alert";
import { Button } from "@/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/empty";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/ui/input-group";
import { Skeleton } from "@/ui/skeleton";

// Formato de números, para Español (España).
const numFormatter = new Intl.NumberFormat("es-es", {
  // 4 decimales para EUR €
  maximumFractionDigits: 4,
});

// Formato de fechas, para Español (España).
const dateFormatter = new Intl.DateTimeFormat("es-es", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

/**
 * Expresión regular para encontrar el mensaje y firma.
 */
const MSG_REGEX =
  /Mensaje:\s(?<mensaje>.+)\s\sFirma:\s(?<firma>0x[a-f0-9]{130})$/;

const verifySchema = z.object({
  txHash: z.custom<Hash>((hash) => isHash(hash as string)),
  from: z.custom<Address>((address) => isAddress(address as string)),
  txValue: z.string(),
  blockNumber: z.bigint(),
  timestamp: z.string(),
  input: z.custom<Hash>((input) => isHex(input)),
});

// Hash nulo por defecto mientras se carga la transacción.
const ZERO_HASH =
  "0x0000000000000000000000000000000000000000000000000000000000000000" as Hash;

/**
 * Verifica una transacción respecto al formato de la demostración.
 *
 * Se utiliza la librería Wagmi y Viem para la verificación de las firmas.
 */
export function VerifyHashBlock({
  uriHash,
  uriChainId,
  eurRate,
}: {
  uriHash: Hash;
  uriChainId: number;
  eurRate: number;
}) {
  const [inEurView, setInEurView] = useState(false);
  const [isHexView, setIsHexView] = useState(true);

  const {
    data: txData,
    isFetching,
    isError,
  } = useTransaction({
    hash: uriHash,
    chainId: uriChainId,
    query: { retry: 1 },
  });

  const { data: blockData } = useBlock({
    blockNumber: txData?.blockNumber,
    includeTransactions: false,
    chainId: uriChainId,
  });

  const form = useForm({
    resolver: zodResolver(verifySchema),
    defaultValues: { txHash: ZERO_HASH },
    mode: "onChange",
  });

  // Cuando la transacción cargue, establece todos los valores.
  useEffect(() => {
    if (!txData) return;

    form.setValue("txHash", txData.hash);
    form.setValue("from", checksumAddress(txData.from));
    form.setValue("txValue", formatEther(txData.value, "wei"), {
      shouldValidate: true,
    });
    form.setValue("blockNumber", txData.blockNumber);
    form.setValue("input", txData.input);

    // Recarga la UI.
    form.trigger(["txHash", "from", "txValue", "blockNumber", "input"]);
  }, [txData]);

  // Obtén la fecha del bloque de la transacción.
  useEffect(() => {
    if (!blockData) return;

    form.setValue(
      "timestamp",
      dateFormatter.format(Number(blockData?.timestamp || 0) * 1000),
      { shouldValidate: true },
    );
  }, [blockData]);

  const { txHash, from, blockNumber, timestamp, txValue, input } = form.watch();

  // Obtén texto UTF-8 del mensaje.
  const normalInput = useMemo(
    () => (input ? fromHex(input, "string") : ""),
    [input],
  );

  // Evalúa el mensaje, revisando si tiene el formato correcto.
  const msgResult = useMemo(() => {
    const match = normalInput.match(MSG_REGEX)?.groups;

    if (!match) return { match: false };

    return {
      match: true,
      message: match.mensaje,
      signature: match.firma as Hash,
    };
  }, [normalInput]);

  // Se verifica la firma una vez se extraiga de la transacción.
  const { data: verified, isPending } = useVerifyMessage({
    address: from,
    message: msgResult?.message,
    signature: msgResult?.signature,
  });

  const explorerBase =
    uriChainId === 1 ? "https://etherscan.io" : "https://hoodi.etherscan.io";

  return (
    <div className="relative w-full max-w-4xl space-y-2">
      {isError && (
        <div className="absolute z-10 flex size-full">
          <Empty className="justify-start max-lg:pt-20 lg:justify-center">
            <EmptyHeader className="rounded-lg bg-zinc-950/90 p-8">
              <EmptyMedia variant="icon" className="bg-red-800/60">
                <BadgeQuestionMarkIcon size={16} className="stroke-white" />
              </EmptyMedia>
              <EmptyTitle className="text-white text-xl">Sin datos</EmptyTitle>
              <EmptyDescription className="text-sm text-zinc-50/95">
                Hubo un error al obtener la transacción. Revisa la URL e
                inténtalo de nuevo.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      )}

      <div className="flex w-full flex-col space-y-8">
        <FieldGroup className={cn({ "blur-xs": isError })}>
          <Field>
            <FieldLabel htmlFor="tx-hash" className="justify-between">
              Hash
              <Button
                asChild
                size="sm"
                type="button"
                variant="outline"
                className={cn({
                  "pointer-events-none opacity-50": txHash === ZERO_HASH,
                })}
              >
                <Link href={`${explorerBase}/tx/${txHash}`} target="_blank">
                  <ExternalLinkIcon size={16} />
                  Ver
                  <span className="@max-xs:hidden"> transacción</span>
                </Link>
              </Button>
            </FieldLabel>
            <InputGroup>
              <InputGroupTextarea
                id="hash-result"
                readOnly
                className="min-h-8 select-text resize-none font-mono tracking-widest"
                value={txHash
                  .slice(2)
                  .match(/.{1,5}/g)
                  ?.join(" ")}
              />

              <InputGroupAddon align="block-end" className="pt-0">
                <CopyButton
                  copyValue={txHash}
                  className="flex w-full"
                  aria-label="Copiar hash"
                  title="Copiar hash"
                  size="icon-sm"
                  disabled={txHash === ZERO_HASH}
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
                            <span className="@max-[12rem]:hidden"> hash</span>
                          </span>
                        </>
                      )}
                    </span>
                  )}
                </CopyButton>
              </InputGroupAddon>
            </InputGroup>

            <FieldDescription>
              El hash de transacción es un identificador único para cada
              transacción en la blockchain.
            </FieldDescription>
          </Field>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="block">Bloque</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="block"
                  className="font-mono"
                  value={
                    typeof blockNumber !== "undefined"
                      ? numFormatter.format(blockNumber)
                      : ""
                  }
                  readOnly
                />
                <InputGroupAddon>
                  <Grid2x2Icon size={16} aria-hidden />
                </InputGroupAddon>
                {typeof blockNumber === "undefined" && (
                  <InputGroupAddon className="m-0 w-full" align="inline-end">
                    <Skeleton className="h-6 w-full" />
                  </InputGroupAddon>
                )}
              </InputGroup>
              <FieldDescription>
                El Nº de bloque que incluyó esta transacción.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="date">Fecha de transacción</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="date"
                  className="font-mono"
                  value={!isFetching ? timestamp?.toString() || "" : ""}
                  readOnly
                />
                <InputGroupAddon>
                  <CalendarIcon size={16} aria-hidden />
                </InputGroupAddon>
                {(typeof timestamp === "undefined" || isFetching) && (
                  <InputGroupAddon className="m-0 w-full" align="inline-end">
                    <Skeleton className="h-6 w-full" />
                  </InputGroupAddon>
                )}
              </InputGroup>
              <FieldDescription>
                La fecha cuando se envió esta transacción.
              </FieldDescription>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <Field className="max-md:col-span-full">
              <FieldLabel htmlFor="from-address">Enviado por</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="from-address"
                  className="font-mono tracking-wide"
                  value={from?.toString() || ""}
                  readOnly
                />
                <InputGroupAddon>
                  <ArrowRightFromLineIcon size={16} aria-hidden />
                </InputGroupAddon>
                {typeof from === "undefined" && (
                  <InputGroupAddon className="m-0 w-full">
                    <Skeleton className="h-6 w-full" />
                  </InputGroupAddon>
                )}
                {from && from !== null && (
                  <InputGroupAddon align="inline-end">
                    <CopyButton
                      copyValue={from}
                      className="@address flex w-full px-2 py-3"
                      aria-label="Copiar dirección"
                      title="Copiar dirección"
                    >
                      {(isCopied) => (
                        <span className="flex items-center gap-2">
                          {isCopied ? (
                            <>
                              <CheckIcon />
                              <span className="@min-lg:block hidden">
                                Copiada
                              </span>
                            </>
                          ) : (
                            <>
                              <CopyIcon />
                              <span className="@min-lg:block hidden">
                                Copiar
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
                La dirección de billetera que envió esta transacción.
              </FieldDescription>
            </Field>

            <Field className="max-md:col-span-full">
              <FieldLabel htmlFor="eth-value">Valor enviado</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="eth-value"
                  className="font-mono tracking-wide"
                  value={
                    typeof txValue !== "undefined"
                      ? inEurView
                        ? numFormatter.format(+txValue * eurRate)
                        : txValue.replace(".", ",")
                      : ""
                  }
                  readOnly
                />
                <InputGroupAddon>
                  <HandCoinsIcon size={16} aria-hidden />
                </InputGroupAddon>
                {typeof txValue === "undefined" && (
                  <InputGroupAddon className="m-0 w-full">
                    <Skeleton className="h-6 w-full" />
                  </InputGroupAddon>
                )}
                <InputGroupAddon align="inline-end">
                  <InputGroupText>{inEurView ? "EUR" : "ETH"}</InputGroupText>
                </InputGroupAddon>
                <InputGroupAddon align="inline-end">
                  {!inEurView ? (
                    <InputGroupButton
                      type="button"
                      variant="outline"
                      onClick={() => setInEurView(true)}
                      aria-label="Ver en EUR"
                      title="Ver en EUR"
                    >
                      <EuroIcon size={16} />
                      <span className="@xs:block hidden">EUR</span>
                    </InputGroupButton>
                  ) : (
                    <InputGroupButton
                      type="button"
                      variant="outline"
                      onClick={() => setInEurView(false)}
                      aria-label="Ver en ETH"
                      title="Ver en ETH"
                    >
                      <Image
                        src="/ethereum.svg"
                        width={16}
                        height={16}
                        alt=""
                      />
                      <span className="@xs:block hidden">ETH</span>
                    </InputGroupButton>
                  )}
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription>
                La cantidad de Ethereum (ETH) enviado.
              </FieldDescription>
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="input-data" className="justify-between">
              Mensaje y firma
              <div className="flex gap-4">
                <CopyButton
                  copyValue={isHexView ? input : normalInput}
                  className="flex w-min px-2"
                  size="icon-sm"
                >
                  {(isCopied) => (
                    <span className="flex items-center gap-2 text-wrap">
                      {isCopied ? (
                        <>
                          <CheckIcon size={16} />
                          <span className="@max-[25rem]:hidden">Copiado</span>
                        </>
                      ) : (
                        <>
                          <CopyIcon size={16} />
                          <span className="@max-[25rem]:hidden">Copiar</span>
                        </>
                      )}
                    </span>
                  )}
                </CopyButton>
                {isHexView ? (
                  <Button
                    size="sm"
                    type="button"
                    variant="outline"
                    onClick={() => setIsHexView(false)}
                    aria-label="Ver en texto"
                    title="Ver en texto"
                  >
                    <SquareChartGanttIcon size={16} />
                    <span className="@3xs:block hidden">Ver en texto</span>
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    type="button"
                    variant="outline"
                    onClick={() => setIsHexView(true)}
                    aria-label="Ver en hexadecimal"
                    title="Ver en hexadecimal"
                  >
                    <BinaryIcon size={16} />
                    <span className="@sm:block hidden">Ver en hexadecimal</span>
                  </Button>
                )}
              </div>
            </FieldLabel>
            <InputGroup className="relative">
              <InputGroupTextarea
                id="input-data"
                title="Solo lectura"
                className={cn("min-h-24 resize-none font-mono", {
                  "tracking-widest": isHexView,
                })}
                readOnly
                disabled
                value={isHexView ? input : normalInput}
              />
              {!input && (
                <InputGroupAddon className="absolute m-0 size-full p-1.5">
                  <div className="relative size-full">
                    <Skeleton className="absolute size-full" />
                  </div>
                </InputGroupAddon>
              )}
            </InputGroup>
            <FieldDescription>
              El texto publicado en la blockchain. Aquí se ve la firma enviada
              (si existe alguna).
            </FieldDescription>
          </Field>
        </FieldGroup>

        <div className="flex flex-col space-y-4">
          <h2 className="text-xl sm:text-2xl">
            Verificación de mensaje y firma:
          </h2>

          {!isError && isFetching && <Skeleton className="h-64 w-full" />}

          {isError ? (
            <p className="font-mono text-muted-foreground">
              No hay datos de transacción.
            </p>
          ) : (
            <div className="space-y-4">
              {!isFetching &&
                ((!normalInput && !msgResult.match) ||
                  (!!normalInput && !msgResult.match)) && (
                  <Alert variant="destructive">
                    <ThumbsDownIcon size={16} />
                    <AlertTitle>Sin formato de firma</AlertTitle>
                    <AlertDescription className="text-muted-foreground">
                      El mensaje no contiene un mensaje y/o su respectiva firma.
                    </AlertDescription>
                  </Alert>
                )}

              {!isFetching && !isError ? (
                msgResult.match ? (
                  isPending ? (
                    <Skeleton className="h-23 w-full" />
                  ) : verified ? (
                    <>
                      <Alert>
                        <BookOpenCheckIcon
                          size={16}
                          className="stroke-emerald-900"
                        />
                        <AlertTitle>¡La firma es válida!</AlertTitle>
                        <AlertDescription>
                          La firma corresponde al mensaje y ha sido firmada por
                          su remitente.
                        </AlertDescription>
                      </Alert>
                      <div className="flex flex-col gap-2">
                        <p>Remitente:</p>
                        <span className="select-all rounded-sm bg-zinc-50 p-4 font-mono">
                          {from}
                        </span>
                      </div>
                    </>
                  ) : (
                    <Alert variant="destructive">
                      <ThumbsDownIcon size={16} />
                      <AlertTitle>Firma no válida</AlertTitle>
                      <AlertDescription>
                        La firma del mensaje no se corresponde a la billetera
                        que lo envió{" "}
                        <code className="select-all font-mono tracking-widest">
                          {from}
                        </code>
                      </AlertDescription>
                    </Alert>
                  )
                ) : null
              ) : null}

              {!isFetching && msgResult.match && (
                <>
                  <Alert>
                    <CheckCircle2Icon
                      size={16}
                      className="stroke-emerald-900"
                    />
                    <AlertTitle>La transacción incluye una firma</AlertTitle>
                    <AlertDescription>
                      Se encontró un mensaje y firma, con el formato correcto.
                    </AlertDescription>
                  </Alert>
                  <div className="space-y-4">
                    <div className="flex flex-col gap-2">
                      <p>Mensaje:</p>
                      <span className="select-all rounded-sm bg-zinc-50 p-4 font-mono">
                        {msgResult.message}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <p>Firma:</p>
                      <span className="select-all rounded-sm bg-zinc-50 p-4 font-mono">
                        {msgResult.signature
                          ?.slice(2)
                          .match(/.{1,5}/g)
                          ?.join(" ")}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
