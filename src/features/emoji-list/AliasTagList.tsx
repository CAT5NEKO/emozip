import { useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";

type AliasTagListProps = {
  aliases: string[];
  onAliasesChange: (aliases: string[]) => void;
};

export function AliasTagList({ aliases, onAliasesChange }: AliasTagListProps) {
  const [inputValue, setInputValue] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const addAlias = () => {
    const trimmed = inputValue.trim();
    if (!trimmed || aliases.includes(trimmed)) {
      setInputValue("");
      return;
    }
    onAliasesChange([...aliases, trimmed]);
    setInputValue("");
  };

  const startEditing = (index: number, value: string) => {
    setEditingIndex(index);
    setEditValue(value);
  };

  const finishEditing = () => {
    if (editingIndex === null) {
      return;
    }
    const trimmed = editValue.trim();
    if (!trimmed) {
      removeAlias(aliases[editingIndex]);
    } else {
      const newAliases = [...aliases];
      newAliases[editingIndex] = trimmed;
      onAliasesChange(Array.from(new Set(newAliases)));
    }
    setEditingIndex(null);
  };

  const removeAlias = (alias: string) => {
    onAliasesChange(aliases.filter((a) => a !== alias));
  };

  const handleAddKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addAlias();
    }
  };

  const handleEditKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      finishEditing();
    } else if (event.key === "Escape") {
      setEditingIndex(null);
    }
  };

  return (
    <div className="flex min-h-7 flex-wrap items-center gap-1 rounded-sm border border-neutral-200 bg-white px-1.5 py-1 focus-within:border-neutral-400 focus-within:ring-2 focus-within:ring-neutral-100">
      {aliases.map((alias, index) => (
        <span
          key={`${alias}-${index}`}
          className="inline-flex max-w-full items-center gap-0.5 rounded-sm bg-neutral-100 py-0.5 pl-1.5 pr-1 text-[11px] text-neutral-700"
        >
          {editingIndex === index ? (
            <input
              autoFocus
              type="text"
              value={editValue}
              onChange={(event) => setEditValue(event.target.value)}
              onKeyDown={handleEditKeyDown}
              onBlur={finishEditing}
              className="h-5 w-20 rounded-sm border border-neutral-400 bg-white px-1 text-[11px] text-neutral-900 outline-none"
            />
          ) : (
            <>
              <button
                type="button"
                onClick={() => startEditing(index, alias)}
                className="max-w-[140px] truncate text-left hover:text-neutral-900"
                title={alias}
              >
                {alias}
              </button>
              <button
                type="button"
                onClick={() => removeAlias(alias)}
                className="rounded-sm p-0.5 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700"
                aria-label={`${alias}を削除`}
              >
                <X className="h-3 w-3" />
              </button>
            </>
          )}
        </span>
      ))}
      <input
        type="text"
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
        onKeyDown={handleAddKeyDown}
        onBlur={addAlias}
        placeholder="追加..."
        aria-label="エイリアスを追加"
        className="h-6 min-w-[64px] flex-1 bg-transparent px-1 text-xs text-neutral-900 outline-none placeholder:text-neutral-400"
      />
    </div>
  );
}
