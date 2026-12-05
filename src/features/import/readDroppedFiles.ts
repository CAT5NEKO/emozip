export const ACCEPTED_EXTENSIONS = [".png", ".gif", ".webp", ".jpg", ".jpeg", ".apng", ".svg"];

const ACCEPTED_IMAGE_TYPES = [
  "image/png",
  "image/gif",
  "image/webp",
  "image/jpeg",
  "image/apng",
  "image/svg+xml",
];

export function isAcceptedImageFile(file: File): boolean {
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  const isAcceptedMime = ACCEPTED_IMAGE_TYPES.includes(type);
  const hasAcceptedExtension = ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));

  return isAcceptedMime || hasAcceptedExtension;
}

async function collectFiles(entry: FileSystemEntry, files: File[]): Promise<void> {
  if (entry.isFile) {
    await new Promise<void>((resolve) => {
      (entry as FileSystemFileEntry).file((file) => {
        if (isAcceptedImageFile(file)) {
          files.push(file);
        }
        resolve();
      });
    });
    return;
  }

  if (entry.isDirectory) {
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    while (true) {
      const entries = await new Promise<FileSystemEntry[]>((resolve, reject) => {
        reader.readEntries(
          (batch) => resolve(batch),
          (error) => reject(error),
        );
      });
      if (entries.length === 0) {
        break;
      }
      await Promise.all(entries.map((child) => collectFiles(child, files)));
    }
  }
}

export async function readFilesFromDataTransfer(dataTransfer: DataTransfer): Promise<File[]> {
  const items = dataTransfer.items;
  if (!items) {
    return [];
  }

  const entries: FileSystemEntry[] = [];
  for (let i = 0; i < items.length; i++) {
    const entry = items[i].webkitGetAsEntry();
    if (entry) {
      entries.push(entry);
    }
  }

  const files: File[] = [];
  await Promise.all(entries.map((entry) => collectFiles(entry, files)));
  return files;
}
