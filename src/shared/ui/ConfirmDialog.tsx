import { useId } from "react";
import * as dialog from "@zag-js/dialog";
import { Portal, normalizeProps, useMachine } from "@zag-js/react";
import { Button } from "./Button.tsx";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
}: ConfirmDialogProps) {
  const id = useId();
  const service = useMachine(dialog.machine, {
    id,
    open,
    role: "alertdialog",
    onOpenChange: (details) => onOpenChange(details.open),
  });
  const api = dialog.connect(service, normalizeProps);

  if (!api.open) {
    return null;
  }

  return (
    <Portal>
      <div {...api.getBackdropProps()} className="fixed inset-0 z-50 bg-neutral-950/40" />
      <div
        {...api.getPositionerProps()}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div
          {...api.getContentProps()}
          className="w-full max-w-sm rounded-sm border border-neutral-200 bg-white p-4 focus:outline-none"
        >
          <h2 {...api.getTitleProps()} className="text-base font-semibold text-neutral-900">
            {title}
          </h2>
          <p
            {...api.getDescriptionProps()}
            className="mt-2 text-sm leading-relaxed text-neutral-600"
          >
            {description}
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <Button {...api.getCloseTriggerProps()} variant="secondary" size="sm">
              キャンセル
            </Button>
            <Button
              variant="dangerSolid"
              size="sm"
              onClick={() => {
                onConfirm();
                api.setOpen(false);
              }}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
