import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Download, LoaderCircle, RefreshCw, Trash2, X } from "lucide-react";
import type { EmojiRecord } from "../../shared/types/emoji.ts";
import { Button, buttonStyles } from "./ui/Button.tsx";
import { Tooltip } from "./ui/Tooltip.tsx";
import { cn } from "../lib/cn.ts";

const INPUT_STYLES =
  "h-8 w-full rounded-md border border-neutral-200 bg-white px-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-100";

type AliasTagListProps = {
  aliases: string[];
  onAliasesChange: (aliases: string[]) => void;
};

function AliasTagList({ aliases, onAliasesChange }: AliasTagListProps) {
  const [inputValue, setInputValue] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const addAlias = () => {
    const trimmed = inputValue.trim();
    if (!trimmed || aliases.includes(trimmed)) {
      setInputValue("");
      return;
    }
    onAliasesChange([...aliases, trimmed]);
    setInputValue("");
  };

  const startEditing = (index: number, value: string) => {
    setEditingIndex(index);
    setEditValue(value);
  };

  const finishEditing = () => {
    if (editingIndex === null) return;
    const trimmed = editValue.trim();
    if (!trimmed) {
      removeAlias(aliases[editingIndex]);
    } else {
      const newAliases = [...aliases];
      newAliases[editingIndex] = trimmed;
      onAliasesChange(Array.from(new Set(newAliases)));
    }
    setEditingIndex(null);
  };

  const removeAlias = (alias: string) => {
    onAliasesChange(aliases.filter((a) => a !== alias));
  };

  const handleAddKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addAlias();
    }
  };

  const handleEditKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      finishEditing();
    } else if (e.key === "Escape") {
      setEditingIndex(null);
    }
  };

  return (
    <div className="flex min-h-8 flex-wrap items-center gap-1 rounded-md border border-neutral-200 bg-white px-1.5 py-1 focus-within:border-neutral-400 focus-within:ring-2 focus-within:ring-neutral-100">
      {aliases.map((alias, index) => (
        <span
          key={`${alias}-${index}`}
          className="inline-flex max-w-full items-center gap-0.5 rounded bg-neutral-100 py-0.5 pl-1.5 pr-1 text-[11px] text-neutral-700"
        >
          {editingIndex === index ? (
            <input
              autoFocus
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={handleEditKeyDown}
              onBlur={finishEditing}
              className="h-5 w-20 rounded-sm border border-neutral-400 bg-white px-1 text-[11px] text-neutral-900 outline-none"
            />
          ) : (
            <>
              <button
                type="button"
                onClick={() => startEditing(index, alias)}
                className="max-w-[140px] truncate text-left hover:text-neutral-900"
                title={alias}
              >
                {alias}
              </button>
              <button
                type="button"
                onClick={() => removeAlias(alias)}
                className="rounded p-0.5 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700"
                aria-label={`${alias}を削除`}
              >
                <X className="h-3 w-3" />
              </button>
            </>
          )}
        </span>
      ))}
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleAddKeyDown}
        onBlur={addAlias}
        placeholder="追加..."
        aria-label="エイリアスを追加"
        className="h-6 min-w-[64px] flex-1 bg-transparent px-1 text-xs text-neutral-900 outline-none placeholder:text-neutral-400"
      />
    </div>
  );
}

type EmojiTableRowProps = {
  record: EmojiRecord;
  isSelected: boolean;
  isExporting: boolean;
  onSelectionChange: (id: string, selected: boolean) => void;
  onRecordChange: (updated: EmojiRecord) => void;
  onDeleteRecord: (id: string) => void;
  onExportSingle: (record: EmojiRecord) => void;
};

function EmojiTableRow({
  record,
  isSelected,
  isExporting,
  onSelectionChange,
  onRecordChange,
  onDeleteRecord,
  onExportSingle,
}: EmojiTableRowProps) {
  const updateField = <K extends keyof EmojiRecord>(field: K, value: EmojiRecord[K]) => {
    onRecordChange({ ...record, [field]: value });
  };

  const cellStyles = "border-b border-neutral-100 px-2 py-2 align-top";

  return (
    <tr className="transition-colors hover:bg-neutral-50/70">
      <td className={cn(cellStyles, "w-10 text-center")}>
        <div className="flex h-8 items-center justify-center">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => onSelectionChange(record.id, e.target.checked)}
            aria-label={`${record.formattedName}を選択`}
            className="h-4 w-4 cursor-pointer accent-neutral-900"
          />
        </div>
      </td>
      <td className={cn(cellStyles, "w-14")}>
        <div className="flex h-8 items-center">
          <div className="flex h-8 w-8 items-center justify-center rounded border border-neutral-200 bg-neutral-50 p-0.5">
            <img
              src={record.imagePreviewUrl}
              alt={record.formattedName}
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </td>
      <td className={cn(cellStyles, "min-w-[160px]")}>
        <input
          type="text"
          value={record.formattedName}
          onChange={(e) => updateField("formattedName", e.target.value)}
          aria-label="絵文字名"
          className={cn(INPUT_STYLES, "font-mono")}
        />
        <p className="mt-1 truncate text-[10px] leading-none text-neutral-400" title={record.fileName}>
          {record.fileName}
        </p>
      </td>
      <td className={cn(cellStyles, "min-w-[120px]")}>
        <input
          type="text"
          value={record.category}
          onChange={(e) => updateField("category", e.target.value)}
          aria-label="カテゴリ"
          className={INPUT_STYLES}
        />
      </td>
      <td className={cn(cellStyles, "min-w-[120px]")}>
        <input
          type="text"
          value={record.license || ""}
          onChange={(e) => updateField("license", e.target.value)}
          aria-label="ライセンス"
          className={INPUT_STYLES}
        />
      </td>
      <td className={cn(cellStyles, "min-w-[180px]")}>
        <AliasTagList
          aliases={record.aliases}
          onAliasesChange={(aliases) => updateField("aliases", aliases)}
        />
      </td>
      <td className={cn(cellStyles, "w-16 text-center")}>
        <div className="flex h-8 items-center justify-center">
          <input
            type="checkbox"
            checked={record.isSensitive}
            onChange={(e) => updateField("isSensitive", e.target.checked)}
            aria-label="センシティブ"
            className="h-4 w-4 cursor-pointer accent-neutral-900"
          />
        </div>
      </td>
      <td className={cn(cellStyles, "w-16 text-center")}>
        <div className="flex h-8 items-center justify-center">
          <input
            type="checkbox"
            checked={record.localOnly}
            onChange={(e) => updateField("localOnly", e.target.checked)}
            aria-label="ローカルのみ"
            className="h-4 w-4 cursor-pointer accent-neutral-900"
          />
        </div>
      </td>
      <td className={cn(cellStyles, "w-24")}>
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
}

type SelectAllCheckboxProps = {
  checked: boolean;
  indeterminate: boolean;
  onChange: (checked: boolean) => void;
};

function SelectAllCheckbox({ checked, indeterminate, onChange }: SelectAllCheckboxProps) {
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
      onChange={(e) => onChange(e.target.checked)}
      aria-label="すべて選択"
      className="h-4 w-4 cursor-pointer accent-neutral-900"
    />
  );
}

type EmojiTableProps = {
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

const HEADER_CELL_STYLES =
  "sticky top-0 z-10 border-b border-neutral-200 bg-neutral-50 px-2 py-2 text-left text-xs font-medium text-neutral-500";

export function EmojiTable({
  records,
  selectedIds,
  exportingIds,
  aliasGenerationEnabled,
  onSelectionChange,
  onSelectAll,
  onRecordChange,
  onDeleteRecord,
  onExportSingle,
  onExportSelected,
  onRetryAliases,
}: EmojiTableProps) {
  const allSelected = records.length > 0 && selectedIds.size === records.length;
  const someSelected = selectedIds.size > 0 && !allSelected;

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
              <EmojiTableRow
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
