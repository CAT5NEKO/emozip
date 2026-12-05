import type { EmojiRecord } from "./types.ts";

export type EmojiNameError = "empty" | "invalid-chars" | "duplicate";

const VALID_NAME_PATTERN = /^[a-z0-9_]+$/;

export function validateEmojiName(name: string): "empty" | "invalid-chars" | null {
  if (name.trim() === "") {
    return "empty";
  }
  if (!VALID_NAME_PATTERN.test(name)) {
    return "invalid-chars";
  }
  return null;
}

export function buildNameErrors(records: EmojiRecord[]): Map<string, EmojiNameError> {
  const errors = new Map<string, EmojiNameError>();
  const seen = new Map<string, string>();

  for (const record of records) {
    const localError = validateEmojiName(record.emojiName);
    if (localError) {
      errors.set(record.id, localError);
      continue;
    }

    const key = record.emojiName.toLowerCase();
    const existingId = seen.get(key);
    if (existingId) {
      errors.set(existingId, "duplicate");
      errors.set(record.id, "duplicate");
    } else {
      seen.set(key, record.id);
    }
  }

  return errors;
}
