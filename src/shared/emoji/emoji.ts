import { toHiragana, isRomaji, toRomaji } from "wanakana";
import type {
  AliasGenerationSettings,
  AppSettings,
  EmojiRecord,
  MetaJsonEmoji,
} from "./types.ts";

const ALLOWED_CHAR_PATTERN = /[^a-z0-9_]/g;
const MULTIPLE_UNDERSCORE_PATTERN = /_+/g;
const LEADING_TRAILING_UNDERSCORE_PATTERN = /^_+|_+$/g;

function generateRecordId(): string {
  return crypto.randomUUID();
}

export function stripFileExtension(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, "");
}

export function formatToMisskeyEmojiName(rawName: string): string {
  const romanized = toRomaji(rawName);
  const lowercased = romanized.toLowerCase();
  const spacesReplaced = lowercased.replace(/[\s\-．。、・]/g, "_");
  const asciiOnly = spacesReplaced.replace(ALLOWED_CHAR_PATTERN, "");
  const normalized = asciiOnly.replace(MULTIPLE_UNDERSCORE_PATTERN, "_");
  return normalized.replace(LEADING_TRAILING_UNDERSCORE_PATTERN, "");
}

export function buildFormattedNameFromFile(file: File): string {
  return formatToMisskeyEmojiName(stripFileExtension(file.name));
}

export function generateAliasForName(name: string, settings: AliasGenerationSettings): string[] {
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

export function buildEmojiRecordFromFile(file: File, settings: AppSettings): EmojiRecord {
  const formattedName = buildFormattedNameFromFile(file);
  const imagePreviewUrl = URL.createObjectURL(file);
  const aliases = generateAliasForName(formattedName, settings.aliasGeneration);

  return {
    id: generateRecordId(),
    fileName: file.name,
    formattedName,
    category: settings.commonCategory,
    aliases,
    isSensitive: false,
    localOnly: false,
    license: settings.commonLicense || null,
    imageFile: file,
    imagePreviewUrl,
  };
}

export async function buildEmojiRecordsFromFiles(
  files: File[],
  settings: AppSettings,
): Promise<EmojiRecord[]> {
  return Promise.resolve(files.map((file) => buildEmojiRecordFromFile(file, settings)));
}

export function revokeEmojiRecordPreviewUrl(record: EmojiRecord): void {
  if (!record.imagePreviewUrl) {
    return;
  }
  URL.revokeObjectURL(record.imagePreviewUrl);
}

function extractExtension(fileName: string): string {
  const lastDotIndex = fileName.lastIndexOf(".");
  if (lastDotIndex === -1) {
    return "";
  }
  return fileName.slice(lastDotIndex);
}

export function convertToMetaJsonEmoji(record: EmojiRecord): MetaJsonEmoji {
  const extension = extractExtension(record.fileName);
  const fileNameInZip = `${record.formattedName}${extension}`;

  const emojiData: MetaJsonEmoji["emoji"] = {
    name: record.formattedName,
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
