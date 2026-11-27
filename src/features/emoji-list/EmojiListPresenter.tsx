import { useEffect, useRef } from "react";
import { Download, RefreshCw } from "lucide-react";
import type { EmojiRecord } from "../../shared/emoji/types.ts";
import { Button } from "../../shared/ui/Button.tsx";
import { cn } from "../../shared/lib/cn.ts";
import { EmojiRow } from "./EmojiRow.tsx";

export type EmojiListProps = {
  records: EmojiRecord[];
  selectedIds: Set<string>;
  exportingIds: Set<string>;
  aliasGenerationEnabled: boolean;
  onSelectionChange: (id: string, selected: boolean) => void;
  onSelectAll: (selected: boolean) => void;
  onRecordChange: (updated: EmojiRecord) => void;
  onDeleteRecord: (id: string) => void;
  onExportSingle: (record: EmojiRecord) => void;
  onExportSelected: () => void;
  onRetryAliases: () => void;
};

export type EmojiListPresenterProps = EmojiListProps & {
  allSelected: boolean;
  someSelected: boolean;
};

const HEADER_CELL_STYLES =
  "sticky top-0 z-10 border-b border-neutral-200 bg-neutral-50 px-2 py-2 text-left text-xs font-medium text-neutral-500";

function SelectAllCheckbox({
  checked,
  indeterminate,
  onChange,
}: {
  checked: boolean;
  indeterminate: boolean;
  onChange: (checked: boolean) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      aria-label="すべて選択"
      className="h-4 w-4 cursor-pointer accent-neutral-900"
    />
  );
}

export function EmojiListPresenter({
  records,
  selectedIds,
  exportingIds,
  aliasGenerationEnabled,
  allSelected,
  someSelected,
  onSelectionChange,
  onSelectAll,
  onRecordChange,
  onDeleteRecord,
  onExportSingle,
  onExportSelected,
  onRetryAliases,
}: EmojiListPresenterProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-4 py-3">
        <div className="flex items-baseline gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
            Step 3
          </span>
          <h2 className="text-sm font-semibold text-neutral-900">絵文字データ</h2>
          <span className="text-xs tabular-nums text-neutral-500">{records.length}件</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {aliasGenerationEnabled && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onRetryAliases}
              disabled={selectedIds.size === 0}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              エイリアス再生成
              <span className="tabular-nums text-neutral-500">({selectedIds.size})</span>
            </Button>
          )}
          <Button
            variant="primary"
            size="sm"
            onClick={onExportSelected}
            disabled={selectedIds.size === 0}
          >
            <Download className="h-3.5 w-3.5" />
            一括エクスポート
            <span className="tabular-nums text-white/70">({selectedIds.size})</span>
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full min-w-[900px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th className={cn(HEADER_CELL_STYLES, "w-10 text-center")}>
                <SelectAllCheckbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  onChange={onSelectAll}
                />
              </th>
              <th className={cn(HEADER_CELL_STYLES, "w-14 text-center")}>画像</th>
              <th className={cn(HEADER_CELL_STYLES, "min-w-[160px]")}>名前</th>
              <th className={cn(HEADER_CELL_STYLES, "min-w-[120px]")}>カテゴリ</th>
              <th className={cn(HEADER_CELL_STYLES, "min-w-[120px]")}>ライセンス</th>
              <th className={cn(HEADER_CELL_STYLES, "min-w-[180px]")}>エイリアス</th>
              <th className={cn(HEADER_CELL_STYLES, "w-16 text-center")}>
                <span title="センシティブ">センシ</span>
              </th>
              <th className={cn(HEADER_CELL_STYLES, "w-16 text-center")}>
                <span title="ローカルのみ">ローカル</span>
              </th>
              <th className={cn(HEADER_CELL_STYLES, "w-24 text-right")}>操作</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <EmojiRow
                key={record.id}
                record={record}
                isSelected={selectedIds.has(record.id)}
                isExporting={exportingIds.has(record.id)}
                onSelectionChange={onSelectionChange}
                onRecordChange={onRecordChange}
                onDeleteRecord={onDeleteRecord}
                onExportSingle={onExportSingle}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
