import { EmojiListPresenter, type EmojiListProps } from "./EmojiListPresenter.tsx";

export function EmojiListContainer(props: EmojiListProps) {
  const { records, selectedIds, nameErrors } = props;
  const allSelected = records.length > 0 && selectedIds.size === records.length;
  const someSelected = selectedIds.size > 0 && !allSelected;
  const selectedHasError = records.some(
    (record) => selectedIds.has(record.id) && nameErrors.has(record.id),
  );

  return (
    <EmojiListPresenter
      {...props}
      allSelected={allSelected}
      someSelected={someSelected}
      selectedHasError={selectedHasError}
    />
  );
}
