"use client";

import { useCallback, useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { UploadCloud, File as FileIcon, X } from "lucide-react";
import { Button } from "./ui/button";

interface FileUploadAreaProps {
  onFilesChange: (files: File[]) => void;
  disabled?: boolean;
  label: string;
}

export default function FileUploadArea({ onFilesChange, disabled, label }: FileUploadAreaProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback((newFiles: FileList | null) => {
    if (newFiles) {
      const filesArray = Array.from(newFiles);
      setFiles(filesArray);
      onFilesChange(filesArray);
    }
  }, [onFilesChange]);

  const onDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled) return;
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const removeFile = (index: number) => {
    const newFiles = [...files];
    newFiles.splice(index, 1);
    setFiles(newFiles);
    onFilesChange(newFiles);
  };

  const clearFiles = () => {
    setFiles([]);
    onFilesChange([]);
  };

  return (
    <div className="space-y-4">
      <div
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-300",
          "flex flex-col items-center justify-center space-y-4",
          disabled ? "cursor-not-allowed bg-muted/50" : "cursor-pointer",
          isDragging ? "border-primary bg-accent/20" : "border-input hover:border-primary/50"
        )}
        onClick={onButtonClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png"
          onChange={onFileChange}
          className="hidden"
          disabled={disabled}
        />
        <div className="bg-accent/20 text-accent-foreground p-3 rounded-full">
            <UploadCloud className="w-10 h-10 text-primary" />
        </div>
        <div className="text-foreground">
          <p className="font-semibold">Click to upload or drag and drop</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </div>
      {files.length > 0 && (
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <h4 className="text-sm font-medium text-muted-foreground">{files.length} file(s) selected</h4>
                <Button variant="ghost" size="sm" onClick={clearFiles} disabled={disabled}>
                    <X className="w-4 h-4 mr-2"/>
                    Clear
                </Button>
            </div>
            <div className="max-h-40 overflow-y-auto space-y-2 rounded-md border p-2">
            {files.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-secondary rounded-md text-sm">
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{file.name}</span>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeFile(index)} disabled={disabled}>
                    <X className="w-4 h-4"/>
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
