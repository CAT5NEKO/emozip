import { memo } from "react";
import { Download, LoaderCircle, Trash2 } from "lucide-react";
import type { EmojiRecord } from "../../shared/emoji/types.ts";
import { buttonStyles } from "../../shared/ui/Button.tsx";
import { Tooltip } from "../../shared/ui/Tooltip.tsx";
import { cn } from "../../shared/lib/cn.ts";
import { AliasTagList } from "./AliasTagList.tsx";

const INPUT_STYLES =
  "h-8 w-full rounded-md border border-neutral-200 bg-white px-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-100";

const CELL_STYLES = "border-b border-neutral-100 px-2 py-2 align-top";

type EmojiRowProps = {
  record: EmojiRecord;
  isSelected: boolean;
  isExporting: boolean;
  onSelectionChange: (id: string, selected: boolean) => void;
  onRecordChange: (updated: EmojiRecord) => void;
  onDeleteRecord: (id: string) => void;
  onExportSingle: (record: EmojiRecord) => void;
};

export const EmojiRow = memo(function EmojiRow({
  record,
  isSelected,
  isExporting,
  onSelectionChange,
  onRecordChange,
  onDeleteRecord,
  onExportSingle,
}: EmojiRowProps) {
  const updateField = <K extends keyof EmojiRecord>(field: K, value: EmojiRecord[K]) => {
    onRecordChange({ ...record, [field]: value });
  };

  return (
    <tr className="transition-colors hover:bg-neutral-50/70">
      <td className={cn(CELL_STYLES, "w-10 text-center")}>
        <div className="flex h-8 items-center justify-center">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(event) => onSelectionChange(record.id, event.target.checked)}
            aria-label={`${record.emojiName}を選択`}
            className="h-4 w-4 cursor-pointer accent-neutral-900"
          />
        </div>
      </td>
      <td className={cn(CELL_STYLES, "w-14")}>
        <div className="flex h-8 items-center">
          <div className="flex h-8 w-8 items-center justify-center rounded border border-neutral-200 bg-neutral-50 p-0.5">
            <img
              src={record.imagePreviewUrl}
              alt={record.emojiName}
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </td>
      <td className={cn(CELL_STYLES, "min-w-[160px]")}>
        <input
          type="text"
          value={record.emojiName}
          onChange={(event) => updateField("emojiName", event.target.value)}
          aria-label="絵文字名"
          className={cn(INPUT_STYLES, "font-mono")}
        />
        <p className="mt-1 truncate text-[10px] leading-none text-neutral-400" title={record.fileName}>
          {record.fileName}
        </p>
      </td>
      <td className={cn(CELL_STYLES, "min-w-[120px]")}>
        <input
          type="text"
          value={record.category}
          onChange={(event) => updateField("category", event.target.value)}
          aria-label="カテゴリ"
          className={INPUT_STYLES}
        />
      </td>
      <td className={cn(CELL_STYLES, "min-w-[120px]")}>
        <input
          type="text"
          value={record.license || ""}
          onChange={(event) => updateField("license", event.target.value)}
          aria-label="ライセンス"
          className={INPUT_STYLES}
        />
      </td>
      <td className={cn(CELL_STYLES, "min-w-[180px]")}>
        <AliasTagList
          aliases={record.aliases}
          onAliasesChange={(aliases) => updateField("aliases", aliases)}
        />
      </td>
      <td className={cn(CELL_STYLES, "w-16 text-center")}>
        <div className="flex h-8 items-center justify-center">
          <input
            type="checkbox"
            checked={record.isSensitive}
            onChange={(event) => updateField("isSensitive", event.target.checked)}
            aria-label="センシティブ"
            className="h-4 w-4 cursor-pointer accent-neutral-900"
          />
        </div>
      </td>
      <td className={cn(CELL_STYLES, "w-16 text-center")}>
        <div className="flex h-8 items-center justify-center">
          <input
            type="checkbox"
            checked={record.localOnly}
            onChange={(event) => updateField("localOnly", event.target.checked)}
            aria-label="ローカルのみ"
            className="h-4 w-4 cursor-pointer accent-neutral-900"
          />
        </div>
      </td>
      <td className={cn(CELL_STYLES, "w-24")}>
        <div className="flex h-8 items-center justify-end gap-0.5">
          <Tooltip label="個別にエクスポート">
            <button
              type="button"
              onClick={() => onExportSingle(record)}
              disabled={isExporting}
              aria-label="個別にエクスポート"
              className={buttonStyles({
                variant: "ghost",
                size: "icon",
                className: "text-neutral-500",
              })}
            >
              {isExporting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
            </button>
          </Tooltip>
          <Tooltip label="削除">
            <button
              type="button"
              onClick={() => onDeleteRecord(record.id)}
              aria-label="削除"
              className={buttonStyles({
                variant: "ghost",
                size: "icon",
                className: "text-neutral-500 hover:bg-red-50 hover:text-red-600",
              })}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </Tooltip>
        </div>
      </td>
    </tr>
  );
});
