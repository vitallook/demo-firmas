import type { ComponentProps, ReactNode } from "react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { InputGroupButton } from "@/ui/input-group";

type CopyButtonProps = Omit<
  ComponentProps<typeof InputGroupButton>,
  "children"
> & {
  copyValue?: string;
  children: (isCopied: boolean) => ReactNode;
};

export function CopyButton({ copyValue, children, ...props }: CopyButtonProps) {
  const { copyToClipboard, isCopied } = useCopyToClipboard();

  return (
    <InputGroupButton
      aria-label="Copiar"
      title="Copiar"
      size="icon-xs"
      {...props}
      onClick={() => {
        copyToClipboard(copyValue || "");
      }}
    >
      {children(isCopied)}
    </InputGroupButton>
  );
}
