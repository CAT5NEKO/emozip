import { useCallback, useState } from "react";
import { DropZoneContainer } from "../features/import/DropZoneContainer.tsx";
import { EmojiListContainer } from "../features/emoji-list/EmojiListContainer.tsx";
import { SettingsSidebar } from "../features/settings/SettingsSidebar.tsx";
import { SettingsDialog } from "../features/settings/SettingsDialog.tsx";
import { ConfirmDialog } from "../shared/ui/ConfirmDialog.tsx";
import { AppPresenter } from "./AppPresenter.tsx";
import { buildEmojiRecords, generateAliases, revokePreviewUrl } from "../shared/emoji/emoji.ts";
import { downloadZip, exportRecordsAsZip } from "../features/export/exportZip.ts";
import type { AppSettings, EmojiRecord } from "../shared/emoji/types.ts";

const DEFAULT_SETTINGS: AppSettings = {
  aliasGeneration: {
    enabled: false,
  },
  commonCategory: "",
  commonLicense: "",
};

export function AppContainer() {
  const [records, setRecords] = useState<EmojiRecord[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [exportingIds, setExportingIds] = useState<Set<string>>(new Set());
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const addFiles = useCallback(
    async (files: File[]) => {
      setIsLoadingFiles(true);
      try {
        const newRecords = buildEmojiRecords(files, settings);
        setRecords((prev) => [...prev, ...newRecords]);
        setSelectedIds((prev) => {
          const next = new Set(prev);
          newRecords.forEach((record) => next.add(record.id));
          return next;
        });
      } finally {
        setIsLoadingFiles(false);
      }
    },
    [settings],
  );

  const toggleSelection = useCallback((id: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (selected) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback(
    (selected: boolean) => {
      if (!selected) {
        setSelectedIds(new Set());
        return;
      }
      setSelectedIds(new Set(records.map((record) => record.id)));
    },
    [records],
  );

  const updateRecord = useCallback((updated: EmojiRecord) => {
    setRecords((prev) => prev.map((record) => (record.id === updated.id ? updated : record)));
  }, []);

  const deleteRecord = useCallback((id: string) => {
    setRecords((prev) => {
      const record = prev.find((item) => item.id === id);
      if (record) {
        revokePreviewUrl(record);
      }
      return prev.filter((item) => item.id !== id);
    });
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const exportOne = useCallback(async (record: EmojiRecord) => {
    setExportingIds((prev) => new Set(prev).add(record.id));
    try {
      const blob = await exportRecordsAsZip([record]);
      downloadZip(blob, `${record.emojiName}.zip`);
    } finally {
      setExportingIds((prev) => {
        const next = new Set(prev);
        next.delete(record.id);
        return next;
      });
    }
  }, []);

  const exportSelected = useCallback(async () => {
    const targets = records.filter((record) => selectedIds.has(record.id));
    if (targets.length === 0) {
      return;
    }

    setExportingIds(new Set(targets.map((record) => record.id)));
    try {
      const blob = await exportRecordsAsZip(targets);
      downloadZip(blob, "misskey-emojis.zip");
    } finally {
      setExportingIds(new Set());
    }
  }, [records, selectedIds]);

  const retryAliases = useCallback(() => {
    if (selectedIds.size === 0) {
      return;
    }

    setRecords((prev) =>
      prev.map((record) => {
        if (!selectedIds.has(record.id)) {
          return record;
        }
        const aliases = generateAliases(record.emojiName, settings.aliasGeneration);
        return { ...record, aliases };
      }),
    );
  }, [selectedIds, settings.aliasGeneration]);

  const reset = useCallback(() => {
    if (records.length === 0) {
      return;
    }
    records.forEach(revokePreviewUrl);
    setRecords([]);
    setSelectedIds(new Set());
    setExportingIds(new Set());
    setSettings(DEFAULT_SETTINGS);
    setIsResetOpen(false);
  }, [records]);

  const settingsSummary = [
    settings.commonCategory ? `カテゴリ: ${settings.commonCategory}` : "カテゴリ未設定",
    settings.commonLicense ? "ライセンス設定済み" : "ライセンス未設定",
  ].join(" / ");

  const list = records.length > 0 ? (
    <EmojiListContainer
      records={records}
      selectedIds={selectedIds}
      exportingIds={exportingIds}
      aliasGenerationEnabled={settings.aliasGeneration.enabled}
      onSelectionChange={toggleSelection}
      onSelectAll={selectAll}
      onRecordChange={updateRecord}
      onDeleteRecord={deleteRecord}
      onExportSingle={exportOne}
      onExportSelected={exportSelected}
      onRetryAliases={retryAliases}
    />
  ) : null;

  return (
    <AppPresenter
      settingsSidebar={<SettingsSidebar settings={settings} onSettingsChange={setSettings} />}
      settingsSummary={settingsSummary}
      onOpenSettings={() => setIsSettingsOpen(true)}
      dropZone={<DropZoneContainer onFilesDropped={addFiles} />}
      isLoadingFiles={isLoadingFiles}
      list={list}
      showEmpty={records.length === 0 && !isLoadingFiles}
      onReset={() => setIsResetOpen(true)}
      resetDisabled={records.length === 0}
      settingsDialog={
        <SettingsDialog
          open={isSettingsOpen}
          onOpenChange={setIsSettingsOpen}
          settings={settings}
          onSettingsChange={setSettings}
        />
      }
      resetDialog={
        <ConfirmDialog
          open={isResetOpen}
          onOpenChange={setIsResetOpen}
          title="すべてのデータを初期化しますか？"
          description="取り込んだ画像、編集内容、設定はすべて削除されます。この操作は取り消せません。"
          confirmLabel="初期化する"
          onConfirm={reset}
        />
      }
    />
  );
}
