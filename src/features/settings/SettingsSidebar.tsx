import { memo } from "react";
import type { AppSettings } from "../../shared/emoji/types.ts";
import { SettingsForm } from "./SettingsForm.tsx";

type SettingsSidebarProps = {
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
};

export const SettingsSidebar = memo(function SettingsSidebar({
  settings,
  onSettingsChange,
}: SettingsSidebarProps) {
  return (
    <aside className="hidden w-72 shrink-0 overflow-y-auto rounded-lg border border-neutral-200 bg-white xl:block 2xl:w-80">
      <div className="border-b border-neutral-200 px-4 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
          Step 1
        </p>
        <h2 className="mt-1 text-sm font-semibold text-neutral-900">一括設定</h2>
        <p className="mt-1 text-xs leading-relaxed text-neutral-500">
          画像を取り込む前に、カテゴリとライセンスを設定してください。
        </p>
      </div>
      <div className="p-4">
        <SettingsForm settings={settings} onSettingsChange={onSettingsChange} />
      </div>
    </aside>
  );
});
