import type { ReactNode } from "react";
import { ChevronRight, FileImage, LoaderCircle, RotateCcw } from "lucide-react";
import { Button } from "../shared/ui/Button.tsx";

type AppPresenterProps = {
  settingsSidebar: ReactNode;
  settingsSummary: string;
  onOpenSettings: () => void;
  dropZone: ReactNode;
  isLoadingFiles: boolean;
  list: ReactNode;
  showEmpty: boolean;
  onReset: () => void;
  resetDisabled: boolean;
  settingsDialog: ReactNode;
  resetDialog: ReactNode;
};

export function AppPresenter({
  settingsSidebar,
  settingsSummary,
  onOpenSettings,
  dropZone,
  isLoadingFiles,
  list,
  showEmpty,
  onReset,
  resetDisabled,
  settingsDialog,
  resetDialog,
}: AppPresenterProps) {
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
          <Button variant="ghost" size="sm" onClick={onReset} disabled={resetDisabled} aria-label="すべてのデータを初期化">
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">初期化</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1680px] min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4 sm:p-6 xl:flex-row xl:gap-6">
        {settingsSidebar}

        <div className="flex min-w-0 flex-1 flex-col gap-4 min-h-0">
          <button
            type="button"
            onClick={onOpenSettings}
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
              <div role="status" className="mb-2 flex items-center gap-2 text-xs text-neutral-500">
                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                ファイルを読み込み中...
              </div>
            )}
            {dropZone}
          </section>

          {list ? (
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white">
              {list}
            </section>
          ) : showEmpty ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-neutral-200 bg-white px-6 py-12 text-center">
              <FileImage className="h-6 w-6 text-neutral-300" />
              <p className="mt-3 text-sm font-medium text-neutral-700">まだ画像がありません</p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                上のエリアに画像ファイルまたはフォルダをドロップしてください。
              </p>
            </div>
          ) : null}
        </div>
      </main>

      {settingsDialog}
      {resetDialog}
    </div>
  );
}
