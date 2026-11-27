import { useRef, useState, type ChangeEvent, type DragEvent, type InputHTMLAttributes } from "react";
import { FolderOpen, ImagePlus, Upload } from "lucide-react";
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
    }
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) {
      return;
    }
    const files = Array.from(event.target.files).filter(isAcceptedFileType);
    if (files.length > 0) {
      onFilesDropped(files);
    }
    event.target.value = "";
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "rounded-lg border border-dashed bg-white p-4 transition-colors sm:p-5",
        isDraggingOver
          ? "border-neutral-900 bg-neutral-50"
          : "border-neutral-300 hover:border-neutral-400",
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 text-neutral-500 sm:flex">
            <Upload className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-neutral-900">
              画像ファイルまたはフォルダをドロップ
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">
              対応形式: PNG, GIF, WebP, JPEG, APNG, SVG
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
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
