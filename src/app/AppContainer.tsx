import { useState, useMemo } from "react";
import { DropZoneContainer } from "../features/import/DropZoneContainer.tsx";
import { EmojiListContainer } from "../features/emoji-list/EmojiListContainer.tsx";
import { SettingsSidebar } from "../features/settings/SettingsSidebar.tsx";
import { SettingsDialog } from "../features/settings/SettingsDialog.tsx";
import { ConfirmDialog } from "../shared/ui/ConfirmDialog.tsx";
import { AppPresenter } from "./AppPresenter.tsx";
import {
  buildEmojiRecordsFromFiles,
  generateAliasForName,
  revokeEmojiRecordPreviewUrl,
} from "../shared/emoji/emoji.ts";
import { exportSelectedRecordsAsZip, triggerZipDownload } from "../features/export/exportZip.ts";
import { JsZipDriver } from "../features/export/zipDriver.ts";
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

  const zipDriver = useMemo(() => new JsZipDriver(), []);

  const handleFilesDropped = async (files: File[]) => {
    setIsLoadingFiles(true);
    try {
      const newRecords = await buildEmojiRecordsFromFiles(files, settings);
      setRecords((prev) => [...prev, ...newRecords]);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        newRecords.forEach((record) => next.add(record.id));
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
    setSelectedIds(new Set(records.map((record) => record.id)));
  };

  const handleRecordChange = (updated: EmojiRecord) => {
    setRecords((prev) => prev.map((record) => (record.id === updated.id ? updated : record)));
  };

  const handleDeleteRecord = (id: string) => {
    const record = records.find((item) => item.id === id);
    if (record) {
      revokeEmojiRecordPreviewUrl(record);
    }
    setRecords((prev) => prev.filter((item) => item.id !== id));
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
    const targetRecords = records.filter((record) => selectedIds.has(record.id));
    if (targetRecords.length === 0) {
      return;
    }

    const allIds = targetRecords.map((record) => record.id);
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

  const list = records.length > 0 ? (
    <EmojiListContainer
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
  ) : null;

  return (
    <AppPresenter
      settingsSidebar={<SettingsSidebar settings={settings} onSettingsChange={setSettings} />}
      settingsSummary={settingsSummary}
      onOpenSettings={() => setIsSettingsOpen(true)}
      dropZone={<DropZoneContainer onFilesDropped={handleFilesDropped} />}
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
          onConfirm={handleReset}
        />
      }
    />
  );
}
