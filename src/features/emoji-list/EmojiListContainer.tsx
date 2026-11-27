import { EmojiListPresenter, type EmojiListProps } from "./EmojiListPresenter.tsx";

export function EmojiListContainer(props: EmojiListProps) {
  const { records, selectedIds } = props;
  const allSelected = records.length > 0 && selectedIds.size === records.length;
  const someSelected = selectedIds.size > 0 && !allSelected;

  return <EmojiListPresenter {...props} allSelected={allSelected} someSelected={someSelected} />;
}
