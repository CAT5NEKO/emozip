import type { DragEvent } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "../../shared/ui/Button.tsx";
import { cn } from "../../shared/lib/cn.ts";

type DropZonePresenterProps = {
  isDraggingOver: boolean;
  isCollapsed: boolean;
  onDragOver: (event: DragEvent<HTMLDivElement>) => void;
  onDragLeave: (event: DragEvent<HTMLDivElement>) => void;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;
  onToggleCollapsed: () => void;
  onOpenFilePicker: () => void;
  onOpenFolderPicker: () => void;
};

export function DropZonePresenter({
  isDraggingOver,
  isCollapsed,
  onDragOver,
  onDragLeave,
  onDrop,
  onToggleCollapsed,
  onOpenFilePicker,
  onOpenFolderPicker,
}: DropZonePresenterProps) {
  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        "rounded-sm border bg-white transition-colors",
        isDraggingOver
          ? "border-neutral-900"
          : isCollapsed
            ? "border-neutral-200 hover:border-neutral-300"
            : "border-neutral-300",
      )}
    >
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-expanded={!isCollapsed}
        className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left"
      >
        <span className="text-sm font-medium text-neutral-900">画像を追加</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-300",
            !isCollapsed && "rotate-180",
          )}
        />
      </button>

      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-in-out",
          isCollapsed ? "[grid-template-rows:0fr]" : "[grid-template-rows:1fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-neutral-100 px-3 py-3 sm:px-4 sm:py-4">
            <div className="flex flex-col items-center text-center">
              <p className="text-sm font-medium text-neutral-900">ここに画像ファイルをドロップ</p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                フォルダをドロップすると、中の画像もまとめて追加されます
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-400">
                PNG / GIF / WebP / JPEG / APNG / SVG
              </p>
            </div>

            <div className="mx-auto mt-3 flex max-w-xs items-center gap-3">
              <span className="h-px flex-1 bg-neutral-200" />
              <span className="text-[11px] text-neutral-400">または</span>
              <span className="h-px flex-1 bg-neutral-200" />
            </div>

            <div className="mt-3 flex flex-col justify-center gap-2 sm:flex-row">
              <Button variant="primary" size="sm" onClick={onOpenFilePicker}>
                ファイルを選択
              </Button>
              <Button variant="secondary" size="sm" onClick={onOpenFolderPicker}>
                フォルダを選択
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
