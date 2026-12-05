import { useEffect, useRef } from "react";
import { ArrowUpDown } from "lucide-react";
import type { EmojiRecord } from "../../shared/emoji/types.ts";
import type { EmojiNameError } from "../../shared/emoji/validate.ts";
import { Button } from "../../shared/ui/Button.tsx";
import { cn } from "../../shared/lib/cn.ts";
import { EmojiRow } from "./EmojiRow.tsx";

export type EmojiListProps = {
  records: EmojiRecord[];
  selectedIds: Set<string>;
  exportingIds: Set<string>;
  nameErrors: Map<string, EmojiNameError>;
  onSelectionChange: (id: string, selected: boolean) => void;
  onSelectAll: (selected: boolean) => void;
  onRecordChange: (updated: EmojiRecord) => void;
  onDeleteRecord: (id: string) => void;
  onExportSingle: (record: EmojiRecord) => void;
  onExportSelected: () => void;
};

export type EmojiListPresenterProps = EmojiListProps & {
  allSelected: boolean;
  someSelected: boolean;
  selectedHasError: boolean;
};

const HEADER_CELL_STYLES =
  "sticky top-0 z-10 border-b border-neutral-200 bg-neutral-50 px-2 py-1.5 text-left text-xs font-medium text-neutral-500";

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
  nameErrors,
  allSelected,
  someSelected,
  selectedHasError,
  onSelectionChange,
  onSelectAll,
  onRecordChange,
  onDeleteRecord,
  onExportSingle,
  onExportSelected,
}: EmojiListPresenterProps) {
  const errorCount = nameErrors.size;
  const scrollRef = useRef<HTMLDivElement>(null);
  const errorCursorRef = useRef(0);

  const jumpToNextError = () => {
    const container = scrollRef.current;
    if (!container) {
      return;
    }
    const rows = Array.from(
      container.querySelectorAll<HTMLTableRowElement>('tr[data-name-error="true"]'),
    );
    if (rows.length === 0) {
      return;
    }
    const index = errorCursorRef.current % rows.length;
    const row = rows[index];
    errorCursorRef.current = (index + 1) % rows.length;
    row.scrollIntoView({ block: "center", behavior: "smooth" });
    const input = row.querySelector<HTMLInputElement>('input[aria-label="絵文字名"]');
    input?.focus({ preventScroll: true });
    input?.select();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-neutral-200 px-3 py-2">
        <div className="flex items-baseline gap-2">
          <h2 className="text-sm font-semibold text-neutral-900">絵文字データ</h2>
          <span className="text-xs tabular-nums text-neutral-500">{records.length}件</span>
          {errorCount > 0 && (
            <button
              type="button"
              onClick={jumpToNextError}
              title="エラー行を順に移動"
              className="inline-flex items-center gap-1 rounded-sm text-xs font-medium tabular-nums text-red-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              エラー: {errorCount}件
              <ArrowUpDown className="h-3 w-3" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selectedHasError && (
            <span className="text-xs font-medium text-red-600">選択中にエラーがあります</span>
          )}
          <Button
            variant="primary"
            size="sm"
            onClick={onExportSelected}
            disabled={selectedIds.size === 0 || selectedHasError}
          >
            一括エクスポート
            <span className="tabular-nums text-white/70">({selectedIds.size})</span>
          </Button>
        </div>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto">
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
                nameError={nameErrors.get(record.id)}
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
