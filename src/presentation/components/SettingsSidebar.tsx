import type { AppSettings } from "../../shared/types/emoji.ts";
import { ToggleSwitch } from "./ui/ToggleSwitch.tsx";
import { cn } from "../lib/cn.ts";

type SettingsSidebarProps = {
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
};

const FIELD_STYLES =
  "w-full rounded-md border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-100";

export function SettingsSidebar({ settings, onSettingsChange }: SettingsSidebarProps) {
  const updateSettings = (partial: Partial<AppSettings>) => {
    onSettingsChange({ ...settings, ...partial });
  };

  const updateAliasGeneration = (enabled: boolean) => {
    updateSettings({ aliasGeneration: { ...settings.aliasGeneration, enabled } });
  };

  return (
    <aside className="w-full shrink-0 rounded-lg border border-neutral-200 bg-white xl:max-h-full xl:w-72 xl:self-start xl:overflow-y-auto 2xl:w-80">
      <div className="border-b border-neutral-200 px-4 py-3">
        <h2 className="text-sm font-semibold text-neutral-900">一括設定</h2>
        <p className="mt-0.5 text-xs text-neutral-500">新しく追加する絵文字に適用されます</p>
      </div>

      <div className="space-y-5 p-4">
        <ToggleSwitch
          checked={settings.aliasGeneration.enabled}
          onCheckedChange={updateAliasGeneration}
          label="エイリアスを自動生成"
          description="ローマ字の名前からひらがなの別名を追加します。"
        />

        <div className="space-y-1.5">
          <label htmlFor="common-category" className="block text-xs font-medium text-neutral-700">
            共通カテゴリ
          </label>
          <input
            id="common-category"
            type="text"
            value={settings.commonCategory}
            onChange={(e) => updateSettings({ commonCategory: e.target.value })}
            placeholder="例: ブルースリー"
            className={cn(FIELD_STYLES, "h-9 px-3")}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="common-license" className="block text-xs font-medium text-neutral-700">
            共通ライセンス
          </label>
          <textarea
            id="common-license"
            rows={4}
            value={settings.commonLicense}
            onChange={(e) => updateSettings({ commonLicense: e.target.value })}
            placeholder="例: テスト"
            className={cn(FIELD_STYLES, "resize-y px-3 py-2 leading-relaxed")}
          />
        </div>

        <p className="rounded-md bg-neutral-50 px-3 py-2 text-[11px] leading-relaxed text-neutral-500">
          ここで入力した内容は、以降にインポートするファイルへ自動的に適用されます。
        </p>
      </div>
    </aside>
  );
}
