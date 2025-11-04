"use client";

import * as React from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/ui/drawer";
import { QRCode } from "./qr-code";

export function QRDialog({
  url,
  children,
}: {
  url?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Código QR</DialogTitle>
            <DialogDescription>
              Al escanear este código QR, se redirigirá a la página de
              verificación.
            </DialogDescription>
          </DialogHeader>
          <UrlQR url={url || ""} />
          <DialogFooter>
            <DrawerClose asChild>
              <Button type="button" className="w-full" variant="default">
                Cerrar diálogo
              </Button>
            </DrawerClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>Código QR</DrawerTitle>
          <DrawerDescription>
            Al escanear este código QR, se redirigirá a la página de
            verificación.
          </DrawerDescription>
        </DrawerHeader>
        <UrlQR url={url || ""} isMobile />
        <DrawerFooter className="pt-4">
          <DrawerClose asChild>
            <Button type="button" className="w-full" variant="default">
              Cerrar diálogo
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function UrlQR({ url, isMobile = false }: { url: string; isMobile?: boolean }) {
  return (
    <div className="flex justify-center">
      <QRCode
        className={cn("w-full rounded border bg-white p-4", {
          "size-96": isMobile,
        })}
        data={url}
      />
    </div>
  );
}
