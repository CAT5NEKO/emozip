import { useRef, useState, type ChangeEvent, type DragEvent, type InputHTMLAttributes } from "react";
import { ChevronDown, FolderOpen, ImagePlus, Upload } from "lucide-react";
import { Button } from "./ui/Button.tsx";
import { cn } from "../lib/cn.ts";

type DropZoneProps = {
  onFilesDropped: (files: File[]) => void;
};

const ACCEPTED_IMAGE_TYPES = [
  "image/png",
  "image/gif",
  "image/webp",
  "image/jpeg",
  "image/apng",
  "image/svg+xml",
];

const ACCEPTED_EXTENSIONS = [".png", ".gif", ".webp", ".jpg", ".jpeg", ".apng", ".svg"];

const DIRECTORY_INPUT_PROPS = {
  webkitdirectory: "",
  directory: "",
} as InputHTMLAttributes<HTMLInputElement>;

function isAcceptedFileType(file: File): boolean {
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  const isAcceptedMime = ACCEPTED_IMAGE_TYPES.includes(type);
  const hasAcceptedExtension = ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));

  return isAcceptedMime || hasAcceptedExtension;
}

async function collectFilesFromEntry(entry: FileSystemEntry, files: File[]): Promise<void> {
  if (entry.isFile) {
    await new Promise<void>((resolve) => {
      (entry as FileSystemFileEntry).file((file) => {
        if (isAcceptedFileType(file)) {
          files.push(file);
        }
        resolve();
      });
    });
    return;
  }

  if (entry.isDirectory) {
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    await new Promise<void>((resolve) => {
      reader.readEntries(async (entries) => {
        await Promise.all(entries.map((child) => collectFilesFromEntry(child, files)));
        resolve();
      });
    });
  }
}

export function DropZone({ onFilesDropped }: DropZoneProps) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    setIsDraggingOver(false);
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingOver(false);

    const items = event.dataTransfer.items;
    if (!items) {
      return;
    }

    const files: File[] = [];
    const entries: FileSystemEntry[] = [];

    for (let i = 0; i < items.length; i++) {
      const entry = items[i].webkitGetAsEntry();
      if (entry) {
        entries.push(entry);
      }
    }

    await Promise.all(entries.map((entry) => collectFilesFromEntry(entry, files)));

    if (files.length > 0) {
      onFilesDropped(files);
      setIsCollapsed(true);
    }
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) {
      return;
    }
    const files = Array.from(event.target.files).filter(isAcceptedFileType);
    if (files.length > 0) {
      onFilesDropped(files);
      setIsCollapsed(true);
    }
    event.target.value = "";
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "rounded-lg border bg-white transition-colors",
        isDraggingOver
          ? "border-neutral-900"
          : isCollapsed
            ? "border-neutral-200 hover:border-neutral-300"
            : "border-neutral-300",
      )}
    >
      <button
        type="button"
        onClick={() => setIsCollapsed((prev) => !prev)}
        aria-expanded={!isCollapsed}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
            Step 2
          </span>
          <span className="text-sm font-medium text-neutral-900">画像を追加</span>
        </span>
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
          <div className="border-t border-neutral-100 px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
            <div className="flex flex-col items-center text-center">
              <Upload className="h-6 w-6 text-neutral-400" />
              <p className="mt-2 text-sm font-medium text-neutral-900">
                ここに画像ファイルをドロップ
              </p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                フォルダをドロップすると、中の画像もまとめて追加されます
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-400">
                PNG / GIF / WebP / JPEG / APNG / SVG
              </p>
            </div>

            <div className="mx-auto mt-4 flex max-w-xs items-center gap-3">
              <span className="h-px flex-1 bg-neutral-200" />
              <span className="text-[11px] text-neutral-400">または</span>
              <span className="h-px flex-1 bg-neutral-200" />
            </div>

            <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
              <Button variant="primary" size="sm" onClick={() => fileInputRef.current?.click()}>
                <ImagePlus className="h-3.5 w-3.5" />
                ファイルを選択
              </Button>
              <Button variant="secondary" size="sm" onClick={() => folderInputRef.current?.click()}>
                <FolderOpen className="h-3.5 w-3.5" />
                フォルダを選択
              </Button>
            </div>
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ACCEPTED_EXTENSIONS.join(",")}
        className="hidden"
        onChange={handleFileInputChange}
      />
      <input
        ref={folderInputRef}
        type="file"
        {...DIRECTORY_INPUT_PROPS}
        className="hidden"
        onChange={handleFileInputChange}
      />
    </div>
  );
}
