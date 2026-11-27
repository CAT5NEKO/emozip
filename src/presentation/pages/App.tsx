import { useState, useMemo } from "react";
import { ChevronRight, FileImage, LoaderCircle, RotateCcw } from "lucide-react";
import { DropZone } from "../components/DropZone.tsx";
import { EmojiTable } from "../components/EmojiTable.tsx";
import { SettingsSidebar } from "../components/SettingsSidebar.tsx";
import { SettingsDialog } from "../components/SettingsDialog.tsx";
import { Button } from "../components/ui/Button.tsx";
import { ConfirmDialog } from "../components/ui/ConfirmDialog.tsx";
import {
  buildEmojiRecordsFromFiles,
  revokeEmojiRecordPreviewUrl,
} from "../../application/services/emoji-record-builder.ts";
import {
  exportSelectedRecordsAsZip,
  triggerZipDownload,
} from "../../application/usecases/export-zip.ts";
import { generateAliasForName } from "../../application/usecases/generate-alias.ts";
import { JsZipDriver } from "../../infrastructure/zip/zip-driver.ts";
import type { AppSettings, EmojiRecord } from "../../shared/types/emoji.ts";

const DEFAULT_SETTINGS: AppSettings = {
  aliasGeneration: {
    enabled: false,
  },
  commonCategory: "",
  commonLicense: "",
};

export function App() {
  const [records, setRecords] = useState<EmojiRecord[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [exportingIds, setExportingIds] = useState<Set<string>>(new Set());
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const zipDriver = useMemo(() => new JsZipDriver(), []);

  const handleFilesDropped = async (files: File[]) => {
    setIsLoadingFiles(true);
    try {
      const newRecords = await buildEmojiRecordsFromFiles(files, settings);
      setRecords((prev) => [...prev, ...newRecords]);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        newRecords.forEach((r) => next.add(r.id));
        return next;
      });
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleSelectionChange = (id: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (selected) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleSelectAll = (selected: boolean) => {
    if (!selected) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(records.map((r) => r.id)));
  };

  const handleRecordChange = (updated: EmojiRecord) => {
    setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleDeleteRecord = (id: string) => {
    const record = records.find((r) => r.id === id);
    if (record) {
      revokeEmojiRecordPreviewUrl(record);
    }
    setRecords((prev) => prev.filter((r) => r.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleExportSingle = async (record: EmojiRecord) => {
    setExportingIds((prev) => new Set(prev).add(record.id));
    try {
      const blob = await exportSelectedRecordsAsZip([record], zipDriver);
      triggerZipDownload(blob, `${record.formattedName}.zip`);
    } finally {
      setExportingIds((prev) => {
        const next = new Set(prev);
        next.delete(record.id);
        return next;
      });
    }
  };

  const handleExportSelected = async () => {
    const targetRecords = records.filter((r) => selectedIds.has(r.id));
    if (targetRecords.length === 0) {
      return;
    }

    const allIds = targetRecords.map((r) => r.id);
    setExportingIds(new Set(allIds));
    try {
      const blob = await exportSelectedRecordsAsZip(targetRecords, zipDriver);
      triggerZipDownload(blob, "misskey-emojis.zip");
    } finally {
      setExportingIds(new Set());
    }
  };

  const handleRetryAliases = () => {
    if (selectedIds.size === 0) {
      return;
    }

    const updatedRecords = records.map((record) => {
      if (!selectedIds.has(record.id)) {
        return record;
      }
      const newAliases = generateAliasForName(record.formattedName, settings.aliasGeneration);
      return { ...record, aliases: newAliases };
    });
    setRecords(updatedRecords);
  };

  const handleReset = () => {
    if (records.length === 0) {
      return;
    }
    records.forEach(revokeEmojiRecordPreviewUrl);
    setRecords([]);
    setSelectedIds(new Set());
    setExportingIds(new Set());
    setSettings(DEFAULT_SETTINGS);
    setIsResetOpen(false);
  };

  const settingsSummary = [
    settings.commonCategory ? `カテゴリ: ${settings.commonCategory}` : "カテゴリ未設定",
    settings.commonLicense ? "ライセンス設定済み" : "ライセンス未設定",
  ].join(" / ");

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-neutral-50 text-neutral-900">
      <header className="sticky top-0 z-30 shrink-0 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-14 w-full max-w-[1680px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="shrink-0 text-sm font-semibold tracking-tight text-neutral-900">
              EmoZip
            </h1>
            <span className="hidden h-3.5 w-px shrink-0 bg-neutral-200 sm:block" />
            <p className="hidden truncate text-xs text-neutral-500 sm:block">
              Misskey 絵文字 ZIP 生成
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsResetOpen(true)}
            disabled={records.length === 0}
            aria-label="すべてのデータを初期化"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">初期化</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1680px] min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4 sm:p-6 xl:flex-row xl:gap-6">
        <SettingsSidebar settings={settings} onSettingsChange={setSettings} />

        <div className="flex min-w-0 flex-1 flex-col gap-4 min-h-0">
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="flex w-full shrink-0 items-center justify-between gap-4 rounded-lg border border-neutral-200 bg-white px-4 py-3 text-left transition-colors hover:border-neutral-300 xl:hidden"
          >
            <span className="flex min-w-0 items-start gap-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[10px] font-semibold text-white">
                1
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-neutral-900">一括設定</span>
                <span className="mt-0.5 block truncate text-xs text-neutral-500">
                  {settingsSummary}
                </span>
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400" />
          </button>

          <section className="shrink-0">
            {isLoadingFiles && (
              <div
                role="status"
                className="mb-2 flex items-center gap-2 text-xs text-neutral-500"
              >
                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                ファイルを読み込み中...
              </div>
            )}
            <DropZone onFilesDropped={handleFilesDropped} />
          </section>

          {records.length > 0 ? (
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white">
              <EmojiTable
                records={records}
                selectedIds={selectedIds}
                exportingIds={exportingIds}
                aliasGenerationEnabled={settings.aliasGeneration.enabled}
                onSelectionChange={handleSelectionChange}
                onSelectAll={handleSelectAll}
                onRecordChange={handleRecordChange}
                onDeleteRecord={handleDeleteRecord}
                onExportSingle={handleExportSingle}
                onExportSelected={handleExportSelected}
                onRetryAliases={handleRetryAliases}
              />
            </section>
          ) : (
            !isLoadingFiles && (
              <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-neutral-200 bg-white px-6 py-12 text-center">
                <FileImage className="h-6 w-6 text-neutral-300" />
                <p className="mt-3 text-sm font-medium text-neutral-700">まだ画像がありません</p>
                <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                  上のエリアに画像ファイルまたはフォルダをドロップしてください。
                </p>
              </div>
            )
          )}
        </div>
      </main>

      <SettingsDialog
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        settings={settings}
        onSettingsChange={setSettings}
      />

      <ConfirmDialog
        open={isResetOpen}
        onOpenChange={setIsResetOpen}
        title="すべてのデータを初期化しますか？"
        description="取り込んだ画像、編集内容、設定はすべて削除されます。この操作は取り消せません。"
        confirmLabel="初期化する"
        onConfirm={handleReset}
      />
    </div>
  );
}
