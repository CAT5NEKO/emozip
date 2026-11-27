import { useId } from "react";
import type { AppSettings } from "../../shared/emoji/types.ts";
import { ToggleSwitch } from "../../shared/ui/ToggleSwitch.tsx";
import { cn } from "../../shared/lib/cn.ts";

type SettingsFormProps = {
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
};

const FIELD_STYLES =
  "w-full rounded-md border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-100";

export function SettingsForm({ settings, onSettingsChange }: SettingsFormProps) {
  const id = useId();
  const categoryId = `${id}-common-category`;
  const licenseId = `${id}-common-license`;

  const updateSettings = (partial: Partial<AppSettings>) => {
    onSettingsChange({ ...settings, ...partial });
  };

  const updateAliasGeneration = (enabled: boolean) => {
    updateSettings({ aliasGeneration: { ...settings.aliasGeneration, enabled } });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor={categoryId} className="block text-xs font-medium text-neutral-700">
          共通カテゴリ
        </label>
        <input
          id={categoryId}
          type="text"
          value={settings.commonCategory}
          onChange={(e) => updateSettings({ commonCategory: e.target.value })}
          placeholder="例: ブルースリー"
          className={cn(FIELD_STYLES, "h-9 px-3")}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor={licenseId} className="block text-xs font-medium text-neutral-700">
          共通ライセンス
        </label>
        <textarea
          id={licenseId}
          rows={3}
          value={settings.commonLicense}
          onChange={(e) => updateSettings({ commonLicense: e.target.value })}
          placeholder="例: テスト"
          className={cn(FIELD_STYLES, "resize-y px-3 py-2 leading-relaxed")}
        />
      </div>

      <ToggleSwitch
        checked={settings.aliasGeneration.enabled}
        onCheckedChange={updateAliasGeneration}
        label="エイリアスを自動生成"
        description="ローマ字の名前からひらがなの別名を追加します。"
      />

      <p className="rounded-md bg-neutral-50 px-3 py-2 text-[11px] leading-relaxed text-neutral-500">
        ここで入力した内容は、以降にインポートするファイルへ自動的に適用されます。
      </p>
    </div>
  );
}
