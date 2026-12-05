import { toHiragana, isRomaji, toRomaji } from "wanakana";
import { repairMojibake } from "./mojibake.ts";
import type { AliasGenerationSettings, AppSettings, EmojiRecord, MetaJsonEmoji } from "./types.ts";

const ALLOWED_CHAR_PATTERN = /[^a-z0-9_]/g;
const MULTIPLE_UNDERSCORE_PATTERN = /_+/g;
const LEADING_TRAILING_UNDERSCORE_PATTERN = /^_+|_+$/g;

export function stripFileExtension(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, "");
}

export function fileExtension(fileName: string): string {
  const lastDotIndex = fileName.lastIndexOf(".");
  return lastDotIndex === -1 ? "" : fileName.slice(lastDotIndex);
}

export function formatEmojiName(rawName: string): string {
  const romanized = toRomaji(rawName);
  const lowercased = romanized.toLowerCase();
  const spacesReplaced = lowercased.replace(/[\s\-．。、・]/g, "_");
  const asciiOnly = spacesReplaced.replace(ALLOWED_CHAR_PATTERN, "");
  const normalized = asciiOnly.replace(MULTIPLE_UNDERSCORE_PATTERN, "_");
  return normalized.replace(LEADING_TRAILING_UNDERSCORE_PATTERN, "");
}

export function buildEmojiNameFromFile(file: File): string {
  return formatEmojiName(repairMojibake(stripFileExtension(file.name)));
}

export function mergeAliases(existing: string[], generated: string[]): string[] {
  return Array.from(new Set([...existing, ...generated]));
}

export function generateAliases(name: string, settings: AliasGenerationSettings): string[] {
  if (!settings.enabled) {
    return [];
  }

  const cleanName = name.replace(/[_-]/g, " ").trim();
  if (!cleanName) {
    return [];
  }

  if (isRomaji(cleanName)) {
    const hiragana = toHiragana(cleanName);
    if (hiragana !== cleanName) {
      return [hiragana];
    }
  }

  return [];
}

export function buildEmojiRecord(file: File, settings: AppSettings): EmojiRecord {
  const emojiName = buildEmojiNameFromFile(file);

  return {
    id: crypto.randomUUID(),
    fileName: file.name,
    emojiName,
    category: settings.commonCategory,
    aliases: generateAliases(emojiName, settings.aliasGeneration),
    isSensitive: false,
    localOnly: false,
    license: settings.commonLicense || null,
    imageFile: file,
    imagePreviewUrl: URL.createObjectURL(file),
  };
}

export function buildEmojiRecords(files: File[], settings: AppSettings): EmojiRecord[] {
  return files.map((file) => buildEmojiRecord(file, settings));
}

export function revokePreviewUrl(record: EmojiRecord): void {
  if (record.imagePreviewUrl) {
    URL.revokeObjectURL(record.imagePreviewUrl);
  }
}

export function toMetaEmoji(record: EmojiRecord): MetaJsonEmoji {
  const fileNameInZip = `${record.emojiName}${fileExtension(record.fileName)}`;

  const emojiData: MetaJsonEmoji["emoji"] = {
    name: record.emojiName,
    category: record.category,
    aliases: record.aliases,
    license: record.license || "",
  };

  if (record.isSensitive) {
    emojiData.isSensitive = true;
  }

  if (record.localOnly) {
    emojiData.localOnly = true;
  }

  return {
    downloaded: true,
    fileName: fileNameInZip,
    emoji: emojiData,
  };
}
