import type { ReactNode } from "react";
import { ChevronRight, LoaderCircle } from "lucide-react";

type AppPresenterProps = {
  settingsSidebar: ReactNode;
  settingsSummary: string;
  onOpenSettings: () => void;
  dropZone: ReactNode;
  isLoadingFiles: boolean;
  list: ReactNode;
  showEmpty: boolean;
  settingsDialog: ReactNode;
  resetDialog: ReactNode;
  toast: ReactNode;
};

export function AppPresenter({
  settingsSidebar,
  settingsSummary,
  onOpenSettings,
  dropZone,
  isLoadingFiles,
  list,
  showEmpty,
  settingsDialog,
  resetDialog,
  toast,
}: AppPresenterProps) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-neutral-50 text-neutral-900">
      <main className="mx-auto flex w-full max-w-[1680px] min-h-0 flex-1 flex-col gap-3 overflow-hidden p-3 sm:p-4 xl:flex-row xl:gap-4">
        {settingsSidebar}

        <div className="flex min-w-0 flex-1 flex-col gap-3 min-h-0">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex w-full shrink-0 items-center justify-between gap-3 rounded-sm border border-neutral-200 bg-white px-3 py-2 text-left transition-colors hover:border-neutral-300 xl:hidden"
          >
            <span className="min-w-0">
              <span className="block text-sm font-medium text-neutral-900">一括設定</span>
              <span className="mt-0.5 block truncate text-xs text-neutral-500">
                {settingsSummary}
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400" />
          </button>

          <section className="shrink-0">
            {isLoadingFiles && (
              <div role="status" className="mb-2 flex items-center gap-2 text-xs text-neutral-500">
                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                ファイルを読み込み中...
              </div>
            )}
            {dropZone}
          </section>

          {list ? (
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-sm border border-neutral-200 bg-white">
              {list}
            </section>
          ) : showEmpty ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-sm border border-dashed border-neutral-200 bg-white px-4 py-8 text-center">
              <p className="text-sm font-medium text-neutral-700">まだ画像がありません</p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                上のエリアに画像ファイルまたはフォルダをドロップしてください。
              </p>
            </div>
          ) : null}
        </div>
      </main>

      {settingsDialog}
      {resetDialog}
      {toast}
    </div>
  );
}
