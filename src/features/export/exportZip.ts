import JSZip from "jszip";
import type { EmojiRecord, MetaJson } from "../../shared/emoji/types.ts";
import { fileExtension, toMetaEmoji } from "../../shared/emoji/emoji.ts";

function buildMetaJson(records: EmojiRecord[]): MetaJson {
  return {
    emojis: records.map(toMetaEmoji),
  };
}

export async function exportRecordsAsZip(records: EmojiRecord[]): Promise<Blob> {
  const zip = new JSZip();

  zip.file("meta.json", JSON.stringify(buildMetaJson(records), null, 2));

  for (const record of records) {
    const arrayBuffer = await record.imageFile.arrayBuffer();
    zip.file(`${record.emojiName}${fileExtension(record.fileName)}`, arrayBuffer);
  }

  return zip.generateAsync({ type: "blob" });
}

export function downloadZip(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}
