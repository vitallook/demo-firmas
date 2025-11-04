"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  BadgeCheckIcon,
  CheckIcon,
  CopyIcon,
  SignatureIcon,
} from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { type Address, type Hash, isAddress, verifyMessage } from "viem";
import { useAccount, useSignMessage } from "wagmi";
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
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/ui/input-group";
import { Spinner } from "@/ui/spinner";

const msgSignSchema = z
  .object({
    direccion: z.custom<Address>(
      (address) => isAddress(address as string, { strict: true }),
      {
        error: "Conecta tu billetera para continuar.",
      },
    ),
    mensaje: z
      .string()
      .min(1, "El mensaje no puede estar vacío.")
      .max(400, "El mensaje excede el límite de 400 caracteres."),
    firma: z
      .string()
      .regex(/0x[a-f0-9]{130}/, "La firma no tiene el formato correcto."),
  })
  .refine(
    async (data) => {
      const isValid = await verifyMessage({
        address: data.direccion as Address,
        message: data.mensaje,
        signature: data.firma as Hash,
      });

      return isValid;
    },
    {
      error: "La firma no es válida para esta billetera.",
      path: ["firma"],
      when(payload) {
        return msgSignSchema
          .pick({ direccion: true, mensaje: true, firma: true })
          .safeParse(payload.value).success;
      },
    },
  );

export function Step2() {
  const { isConnected, address } = useAccount();

  const [setDemoProps, setIsSigning, prevStep, nextStep] = useDemoSteps(
    useShallow((state) => [
      state.setDemoProps,
      state.setIsSigning,
      state.prevStep,
      state.nextStep,
    ]),
  );

  const form = useForm<z.infer<typeof msgSignSchema>>({
    resolver: zodResolver(msgSignSchema),
    defaultValues: {
      direccion: "" as Address,
      mensaje: "",
      firma: "",
    },
  });

  const { isValid } = form.formState;

  const [currMsg, currSig, currAddress] = form.watch([
    "mensaje",
    "firma",
    "direccion",
  ]);

  useEffect(() => {
    if (address && currAddress !== address) {
      form.setValue("direccion", address);
    }
  }, [currAddress, address]);

  const {
    signMessage,
    isPending: isSignPending,
    isSuccess: isSignSuccess,
  } = useSignMessage({
    mutation: {
      onSuccess(data) {
        toast.success("La firma se ha recibido");
        form.setValue("firma", data);
        form.trigger("firma");
      },
      onError() {
        toast.error("Firma no recibida");
      },
    },
  });

  useEffect(() => {
    setIsSigning(isSignPending);
  }, [isSignPending]);

  const isValidMessage =
    !currSig && currMsg.length !== 0 && currMsg.length <= 400;

  const clickSign = () => signMessage({ message: currMsg });

  async function onSubmit(data: z.infer<typeof msgSignSchema>) {
    setDemoProps(data);
    nextStep();
  }

  return (
    <>
      <CardContent>
        <form id="sign-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="direccion"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="sign-address">
                    Dirección de billetera
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      placeholder={field.value}
                      aria-invalid={fieldState.invalid}
                      className="font-mono tracking-wider"
                      readOnly
                    />
                    <InputGroupAddon align="inline-end">
                      <CopyButton
                        copyValue={field.value}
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
                  </InputGroup>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="mensaje"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="sign-form-desc">Mensaje</FieldLabel>
                  <InputGroup>
                    <InputGroupTextarea
                      {...field}
                      id="sign-form-desc"
                      placeholder="Texto de ejemplo"
                      className="min-h-24 resize-none font-mono"
                      aria-invalid={fieldState.invalid}
                      disabled={!!currSig}
                    />
                    <InputGroupAddon align="block-end">
                      <InputGroupText className="tabular-nums">
                        {field.value.length}/400 caracteres
                      </InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldDescription>
                    Cualquier mensaje es válido. El mismo mensaje, genera
                    siempre la misma firma para tu billetera.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="firma"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="signature-result">
                    Firma generada
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupTextarea
                      {...field}
                      id="signature-result"
                      placeholder="No hay firma"
                      aria-invalid={fieldState.invalid}
                      readOnly
                      className={cn("min-h-8 resize-none font-mono", {
                        italic: !field.value,
                        "select-text tracking-widest": !!field.value,
                      })}
                      value={field.value
                        .slice(2)
                        .match(/.{1,5}/g)
                        ?.join(" ")}
                    />
                    {!!currSig && (
                      <InputGroupAddon align="block-end" className="pt-0">
                        <CopyButton
                          copyValue={field.value}
                          className="flex w-full"
                          aria-label="Copiar firma"
                          title="Copiar firma"
                          size="icon-sm"
                        >
                          {(isCopied) => (
                            <span className="flex items-center gap-2 text-wrap">
                              {isCopied ? (
                                <>
                                  <CheckIcon size={16} />
                                  <span className="@max-3xs:hidden">
                                    Firma copiada
                                  </span>
                                  <span className="@max-3xs:block hidden">
                                    Copiada
                                  </span>
                                </>
                              ) : (
                                <>
                                  <CopyIcon size={16} />
                                  <span>
                                    Copiar
                                    <span className="@max-3xs:hidden">
                                      {" "}
                                      firma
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
                    Aquí aparecerá el resultado de firmar el mensaje. Único para
                    tu billetera.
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
          className="col-span-full text-wrap bg-blue-800 hover:bg-blue-800/90"
          disabled={isSignPending || !isValidMessage || !isConnected}
          onClick={clickSign}
        >
          {!isSignSuccess ? (
            isSignPending ? (
              <>
                <Spinner className="max-[25rem]:hidden" />
                Firmando...
              </>
            ) : (
              <>
                <SignatureIcon size={16} className="max-[25rem]:hidden" />
                Firmar mensaje
              </>
            )
          ) : (
            <>
              <BadgeCheckIcon size={16} className="max-[25rem]:hidden" />
              Mensaje firmado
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
            form="sign-form"
            className="order-1 lg:order-2"
            disabled={!isValid || !isConnected}
          >
            Siguiente
          </Button>
        </div>
      </CardFooter>
    </>
  );
}

export function Step2Check({
  step: { title, description },
  index,
  totalSteps,
}: BaseCheck) {
  const isSigning = useDemoSteps((state) => state.isSigning);

  return (
    <CheckBase
      loading={isSigning}
      {...{ title, description, index, totalSteps }}
    />
  );
}
