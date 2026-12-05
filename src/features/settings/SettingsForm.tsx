import { useId } from "react";
import type { AppSettings } from "../../shared/emoji/types.ts";
import { Button } from "../../shared/ui/Button.tsx";
import { ToggleSwitch } from "../../shared/ui/ToggleSwitch.tsx";
import { cn } from "../../shared/lib/cn.ts";

type SettingsFormProps = {
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
  selectedCount: number;
  onApply: () => void;
  onReset: () => void;
  resetDisabled: boolean;
};

const FIELD_STYLES =
  "w-full rounded-sm border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-100";

export function SettingsForm({
  settings,
  onSettingsChange,
  selectedCount,
  onApply,
  onReset,
  resetDisabled,
}: SettingsFormProps) {
  const id = useId();
  const categoryId = `${id}-common-category`;
  const licenseId = `${id}-common-license`;

  const updateSettings = (partial: Partial<AppSettings>) => {
    onSettingsChange({ ...settings, ...partial });
  };

  const updateAliasGeneration = (enabled: boolean) => {
    updateSettings({ aliasGeneration: { ...settings.aliasGeneration, enabled } });
  };

  const hasApplicableSetting =
    settings.commonCategory.trim() !== "" ||
    settings.commonLicense.trim() !== "" ||
    settings.aliasGeneration.enabled;
  const applyDisabled = selectedCount === 0 || !hasApplicableSetting;

  return (
    <div className="space-y-3">
      <div className="space-y-1 text-xs leading-relaxed text-neutral-500">
        <p>
          <span className="font-medium text-neutral-700">取り込み前:</span> 新しい画像へ自動適用
        </p>
        <p>
          <span className="font-medium text-neutral-700">取り込み後:</span>{" "}
          選択中の画像へまとめて適用
        </p>
      </div>

      <div className="space-y-1">
        <label htmlFor={categoryId} className="block text-xs font-medium text-neutral-700">
          共通カテゴリ
        </label>
        <input
          id={categoryId}
          type="text"
          value={settings.commonCategory}
          onChange={(e) => updateSettings({ commonCategory: e.target.value })}
          placeholder="例: ブルースリー"
          className={cn(FIELD_STYLES, "h-8 px-2")}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor={licenseId} className="block text-xs font-medium text-neutral-700">
          共通ライセンス
        </label>
        <textarea
          id={licenseId}
          rows={3}
          value={settings.commonLicense}
          onChange={(e) => updateSettings({ commonLicense: e.target.value })}
          placeholder="例: テスト"
          className={cn(FIELD_STYLES, "resize-y px-2 py-1.5 leading-relaxed")}
        />
      </div>

      <ToggleSwitch
        checked={settings.aliasGeneration.enabled}
        onCheckedChange={updateAliasGeneration}
        label="エイリアスを自動生成"
        description="ローマ字の名前からひらがなの別名を追加します。"
      />

      <div className="space-y-1">
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={onApply}
          disabled={applyDisabled}
        >
          選択中の絵文字に適用
          <span className="tabular-nums text-neutral-500">({selectedCount})</span>
        </Button>
        {selectedCount === 0 && (
          <p className="text-[11px] leading-relaxed text-neutral-500">
            画像を追加・選択すると適用できます。
          </p>
        )}
      </div>

      <div className="border-t border-neutral-200 pt-3">
        <Button
          variant="danger"
          size="sm"
          className="w-full"
          onClick={onReset}
          disabled={resetDisabled}
        >
          すべてのデータを初期化
        </Button>
      </div>
    </div>
  );
}
