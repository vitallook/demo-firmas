"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  QrCodeIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { type Hash, isHash } from "viem";
import { useAccount } from "wagmi";
import * as z from "zod";
import { CopyButton } from "@/components/copy-button";
import { QRDialog } from "@/components/qr-dialog";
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
  InputGroupInput,
  InputGroupTextarea,
} from "@/ui/input-group";

const hashSchema = z.object({
  hash: z.custom<Hash>(
    (hash) => isHash(hash as string),
    "El hash de la transacción no es válido.",
  ),
  shareUrl: z.string(),
});

if (
  process.env.NODE_ENV === "production" &&
  !process.env.NEXT_PUBLIC_APP_DOMAIN
) {
  throw new Error("`NEXT_PUBLIC_APP_DOMAIN` no está definido");
}

const shareDomain =
  process.env.NODE_ENV === "production"
    ? `https://${process.env.NEXT_PUBLIC_APP_DOMAIN}` || "http://localhost:3000"
    : "http://localhost:3000";

export function Step4() {
  const { chain, chainId } = useAccount();

  const explorerBase =
    chain?.blockExplorers?.default.url || "https://etherscan.io";

  const prevStep = useDemoSteps((state) => state.prevStep);

  const hash = useDemoSteps((state) => state.hash);

  const form = useForm<z.infer<typeof hashSchema>>({
    resolver: zodResolver(hashSchema),
    defaultValues: {
      hash: "" as Hash,
      shareUrl: "",
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (hash) {
      form.setValue("hash", hash, { shouldValidate: true });
      form.setValue(
        "shareUrl",
        `${shareDomain}/verificar?hash=${hash}&chainId=${chainId || 1}`,
      );
    }
  }, [hash]);

  const shareURL = form.watch("shareUrl");

  return (
    <>
      <CardContent>
        <FieldGroup>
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
                    aria-disabled={!hash}
                    className={cn({
                      "pointer-events-none opacity-50": !hash,
                    })}
                  >
                    <Link href={`${explorerBase}/tx/${hash}`} target="_blank">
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
                    aria-invalid={fieldState.invalid}
                    readOnly
                    className={cn("min-h-8 resize-none font-mono", {
                      "select-text tracking-widest": !!hash,
                    })}
                    value={
                      hash
                        ? hash
                            .slice(2)
                            .match(/.{1,5}/g)
                            ?.join(" ")
                        : ""
                    }
                  />
                  {!!hash && (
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
                  Este es tu hash de transacción. Compártelo y cualquiera podrá
                  encontrar tu verificación en la blockchain.
                </FieldDescription>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="shareUrl"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="share-url" className="justify-between">
                  URL de verificación
                  <CopyButton
                    copyValue={field.value}
                    className="flex w-min px-3"
                    aria-label="Copiar URL"
                    title="Copiar URL"
                  >
                    {(isCopied) => (
                      <span className="flex items-center gap-2">
                        {isCopied ? (
                          <>
                            <CheckIcon />
                            <span className="@min-xs:block hidden">
                              URL Copiada
                            </span>
                          </>
                        ) : (
                          <>
                            <CopyIcon />
                            <span className="@min-xs:block hidden">
                              Copiar URL
                            </span>
                          </>
                        )}
                      </span>
                    )}
                  </CopyButton>
                </FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id="share-url"
                    value={field.value}
                    aria-invalid={fieldState.invalid}
                    className="select-text font-mono text-xs tracking-wider md:text-xs"
                    readOnly
                  />
                </InputGroup>

                <FieldDescription>
                  La URL de verificación mostrará la información de la
                  transacción y firma, validando ambas.
                </FieldDescription>
              </Field>
            )}
          />
        </FieldGroup>
      </CardContent>

      <CardFooter className="flex flex-col space-y-2">
        <QRDialog url={shareURL}>
          <Button
            type="button"
            className="col-span-full text-wrap bg-indigo-700 hover:bg-indigo-700/90"
            disabled={!hash}
          >
            <QrCodeIcon size={16} className="max-[25rem]:hidden" />
            Mostrar código QR
          </Button>
        </QRDialog>

        <div className="col-span-full grid gap-2 lg:grid-flow-col">
          <Button type="button" variant="outline" onClick={prevStep}>
            Anterior
          </Button>
        </div>
      </CardFooter>
    </>
  );
}

export function Step4Check({
  step: { title, description },
  index,
  totalSteps,
}: BaseCheck) {
  const hash = useDemoSteps((state) => state.hash);
  const step = useDemoSteps((state) => state.step);

  return (
    <CheckBase
      completed={step === 4 && !!hash}
      {...{ title, description, index, totalSteps }}
    />
  );
}
