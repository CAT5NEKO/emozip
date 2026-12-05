import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DropZoneContainer } from "../features/import/DropZoneContainer.tsx";
import { EmojiListContainer } from "../features/emoji-list/EmojiListContainer.tsx";
import { SettingsSidebar } from "../features/settings/SettingsSidebar.tsx";
import { SettingsDialog } from "../features/settings/SettingsDialog.tsx";
import { ConfirmDialog } from "../shared/ui/ConfirmDialog.tsx";
import { Toast } from "../shared/ui/Toast.tsx";
import { AppPresenter } from "./AppPresenter.tsx";
import {
  buildEmojiRecords,
  generateAliases,
  mergeAliases,
  revokePreviewUrl,
} from "../shared/emoji/emoji.ts";
import { buildNameErrors } from "../shared/emoji/validate.ts";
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
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const nameErrors = useMemo(() => buildNameErrors(records), [records]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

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

  const applySettingsToSelected = useCallback(() => {
    if (selectedIds.size === 0) {
      return;
    }

    const commonCategory = settings.commonCategory.trim();
    const commonLicense = settings.commonLicense.trim();

    setRecords((prev) =>
      prev.map((record) => {
        if (!selectedIds.has(record.id)) {
          return record;
        }

        let next = record;

        if (commonCategory && next.category.trim() === "") {
          next = { ...next, category: settings.commonCategory };
        }

        if (commonLicense) {
          const existingLicense = (next.license ?? "").trim();
          if (existingLicense === "") {
            next = { ...next, license: settings.commonLicense };
          } else if (!existingLicense.includes(commonLicense)) {
            next = { ...next, license: `${next.license ?? ""}\n${settings.commonLicense}` };
          }
        }

        next = {
          ...next,
          aliases: mergeAliases(
            next.aliases,
            generateAliases(next.emojiName, settings.aliasGeneration),
          ),
        };

        return next;
      }),
    );

    showToast(`選択中の${selectedIds.size}件に適用しました`);
  }, [selectedIds, settings, showToast]);

  const exportOne = useCallback(
    async (record: EmojiRecord) => {
      const error = nameErrors.get(record.id);
      if (error === "empty" || error === "invalid-chars") {
        return;
      }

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
    },
    [nameErrors],
  );

  const exportSelected = useCallback(async () => {
    const targets = records.filter((record) => selectedIds.has(record.id));
    if (targets.length === 0) {
      return;
    }
    if (targets.some((record) => nameErrors.has(record.id))) {
      return;
    }

    setExportingIds(new Set(targets.map((record) => record.id)));
    try {
      const blob = await exportRecordsAsZip(targets);
      downloadZip(blob, "misskey-emojis.zip");
    } finally {
      setExportingIds(new Set());
    }
  }, [records, selectedIds, nameErrors]);

  const reset = useCallback(() => {
    if (records.length === 0) {
      return;
    }
    records.forEach(revokePreviewUrl);
    setRecords([]);
    setSelectedIds(new Set());
    setExportingIds(new Set());
    setSettings(DEFAULT_SETTINGS);
    setToastMessage(null);
    setIsResetOpen(false);
  }, [records]);

  const settingsSummary = [
    settings.commonCategory ? `カテゴリ: ${settings.commonCategory}` : "カテゴリ未設定",
    settings.commonLicense ? "ライセンス設定済み" : "ライセンス未設定",
  ].join(" / ");

  const list =
    records.length > 0 ? (
      <EmojiListContainer
        records={records}
        selectedIds={selectedIds}
        exportingIds={exportingIds}
        nameErrors={nameErrors}
        onSelectionChange={toggleSelection}
        onSelectAll={selectAll}
        onRecordChange={updateRecord}
        onDeleteRecord={deleteRecord}
        onExportSingle={exportOne}
        onExportSelected={exportSelected}
      />
    ) : null;

  return (
    <AppPresenter
      settingsSidebar={
        <SettingsSidebar
          settings={settings}
          onSettingsChange={setSettings}
          selectedCount={selectedIds.size}
          onApply={applySettingsToSelected}
          onReset={() => setIsResetOpen(true)}
          resetDisabled={records.length === 0}
        />
      }
      settingsSummary={settingsSummary}
      onOpenSettings={() => setIsSettingsOpen(true)}
      dropZone={<DropZoneContainer onFilesDropped={addFiles} />}
      isLoadingFiles={isLoadingFiles}
      list={list}
      showEmpty={records.length === 0 && !isLoadingFiles}
      toast={<Toast message={toastMessage} />}
      settingsDialog={
        <SettingsDialog
          open={isSettingsOpen}
          onOpenChange={setIsSettingsOpen}
          settings={settings}
          onSettingsChange={setSettings}
          selectedCount={selectedIds.size}
          onApply={applySettingsToSelected}
          onReset={() => setIsResetOpen(true)}
          resetDisabled={records.length === 0}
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
