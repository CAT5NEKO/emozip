import { memo, useId } from "react";
import * as dialog from "@zag-js/dialog";
import { Portal, normalizeProps, useMachine } from "@zag-js/react";
import { X } from "lucide-react";
import type { AppSettings } from "../../shared/emoji/types.ts";
import { Button } from "../../shared/ui/Button.tsx";
import { SettingsForm } from "./SettingsForm.tsx";

type SettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
  selectedCount: number;
  onApply: () => void;
  onReset: () => void;
  resetDisabled: boolean;
};

export const SettingsDialog = memo(function SettingsDialog({
  open,
  onOpenChange,
  settings,
  onSettingsChange,
  selectedCount,
  onApply,
  onReset,
  resetDisabled,
}: SettingsDialogProps) {
  const id = useId();
  const service = useMachine(dialog.machine, {
    id,
    open,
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
        className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      >
        <div
          {...api.getContentProps()}
          className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-sm border border-neutral-200 bg-white p-4 focus:outline-none sm:rounded-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 {...api.getTitleProps()} className="text-base font-semibold text-neutral-900">
                一括設定
              </h2>
              <p
                {...api.getDescriptionProps()}
                className="mt-1 text-xs leading-relaxed text-neutral-500"
              >
                共通カテゴリ・ライセンス・エイリアスを設定します。
              </p>
            </div>
            <Button {...api.getCloseTriggerProps()} variant="ghost" size="icon" aria-label="閉じる">
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-4">
            <SettingsForm
              settings={settings}
              onSettingsChange={onSettingsChange}
              selectedCount={selectedCount}
              onApply={onApply}
              onReset={onReset}
              resetDisabled={resetDisabled}
            />
          </div>
        </div>
      </div>
    </Portal>
  );
});
