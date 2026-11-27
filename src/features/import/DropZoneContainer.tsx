import { memo, useRef, useState, type ChangeEvent, type DragEvent, type InputHTMLAttributes } from "react";
import { DropZonePresenter } from "./DropZonePresenter.tsx";
import { ACCEPTED_EXTENSIONS, isAcceptedImageFile, readFilesFromDataTransfer } from "./readDroppedFiles.ts";

const DIRECTORY_INPUT_PROPS = {
  webkitdirectory: "",
  directory: "",
} as InputHTMLAttributes<HTMLInputElement>;

type DropZoneContainerProps = {
  onFilesDropped: (files: File[]) => void;
};

export const DropZoneContainer = memo(function DropZoneContainer({
  onFilesDropped,
}: DropZoneContainerProps) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => fileInputRef.current?.click();
  const openFolderPicker = () => folderInputRef.current?.click();
  const toggleCollapsed = () => setIsCollapsed((prev) => !prev);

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

    const files = await readFilesFromDataTransfer(event.dataTransfer);
    if (files.length > 0) {
      onFilesDropped(files);
      setIsCollapsed(true);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) {
      return;
    }
    const files = Array.from(event.target.files).filter(isAcceptedImageFile);
    if (files.length > 0) {
      onFilesDropped(files);
      setIsCollapsed(true);
    }
    event.target.value = "";
  };

  return (
    <>
      <DropZonePresenter
        isDraggingOver={isDraggingOver}
        isCollapsed={isCollapsed}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onToggleCollapsed={toggleCollapsed}
        onOpenFilePicker={openFilePicker}
        onOpenFolderPicker={openFolderPicker}
      />
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ACCEPTED_EXTENSIONS.join(",")}
        className="hidden"
        onChange={handleInputChange}
      />
      <input
        ref={folderInputRef}
        type="file"
        {...DIRECTORY_INPUT_PROPS}
        className="hidden"
        onChange={handleInputChange}
      />
    </>
  );
});
