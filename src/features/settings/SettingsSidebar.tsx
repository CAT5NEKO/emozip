import { memo } from "react";
import type { AppSettings } from "../../shared/emoji/types.ts";
import { SettingsForm } from "./SettingsForm.tsx";

type SettingsSidebarProps = {
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
  selectedCount: number;
  onApply: () => void;
  onReset: () => void;
  resetDisabled: boolean;
};

export const SettingsSidebar = memo(function SettingsSidebar({
  settings,
  onSettingsChange,
  selectedCount,
  onApply,
  onReset,
  resetDisabled,
}: SettingsSidebarProps) {
  return (
    <aside className="hidden w-72 shrink-0 overflow-y-auto rounded-sm border border-neutral-200 bg-white xl:block 2xl:w-80">
      <div className="border-b border-neutral-200 px-3 py-2">
        <h2 className="text-sm font-semibold text-neutral-900">一括設定</h2>
      </div>
      <div className="p-3">
        <SettingsForm
          settings={settings}
          onSettingsChange={onSettingsChange}
          selectedCount={selectedCount}
          onApply={onApply}
          onReset={onReset}
          resetDisabled={resetDisabled}
        />
      </div>
    </aside>
  );
});
