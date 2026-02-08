"use client";

import { useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { motion } from "framer-motion";
import { Upload, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ACCEPTED_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
};

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

interface ImageUploadProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export function ImageUpload({ onFileSelect, disabled }: ImageUploadProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: MAX_SIZE,
    maxFiles: 1,
    disabled,
    noClick: false,
  });

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (disabled) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file && file.size <= MAX_SIZE) {
            const ext = file.name.split(".").pop()?.toLowerCase();
            if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext || "")) {
              e.preventDefault();
              onFileSelect(file);
              break;
            }
          }
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [onFileSelect, disabled]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-xl mx-auto"
    >
      <div
        {...getRootProps()}
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-12 transition-all duration-300 cursor-pointer",
          "bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900",
          "border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500",
          isDragActive && "border-blue-500 bg-blue-50 dark:bg-blue-950/30 scale-[1.02]",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <div
            className={cn(
              "p-4 rounded-full transition-colors",
              isDragActive ? "bg-blue-100 dark:bg-blue-900/50" : "bg-slate-200 dark:bg-slate-700"
            )}
          >
            <Upload className="h-12 w-12 text-slate-600 dark:text-slate-400" />
          </div>
          <div>
            <p className="text-lg font-medium text-slate-700 dark:text-slate-300">
              {isDragActive ? "Drop your image here" : "Drag & drop your image"}
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              or click to browse • JPG, PNG, WEBP, GIF • Max 10MB
            </p>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              Paste from clipboard (Ctrl/Cmd+V) works too
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="gap-2"
            onClick={(e) => {
              e.stopPropagation();
              open();
            }}
            disabled={disabled}
          >
            <ImagePlus className="h-5 w-5" />
            Choose File
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
