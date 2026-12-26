"use client";

import { X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface ImagePreviewProps {
  file: File | null;
  url?: string;
  alt?: string;
  shape?: "circle" | "landscape";
  onClearFile?: () => void;
}

export function ImagePreview({
  file,
  url,
  alt = "Selected image preview",
  shape = "landscape",
  onClearFile,
}: ImagePreviewProps) {
  const [failedSrc, setFailedSrc] = useState<string>("");

  const objectUrl = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);

  useEffect(() => {
    if (!objectUrl) return;
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const trimmedUrl = url?.trim() ?? "";
  const previewSrc = objectUrl || (trimmedUrl.startsWith("http") ? trimmedUrl : "");

  if (!previewSrc || failedSrc === previewSrc) {
    return null;
  }

  return (
    <div className="mt-2 flex items-center gap-3">
      <div
        className={`relative overflow-hidden border border-border bg-secondary ${
          shape === "circle" ? "h-16 w-16 rounded-full" : "aspect-[4/3] w-28 rounded-[8px]"
        }`}
      >
        <img
          src={previewSrc}
          alt={alt}
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(previewSrc)}
        />
      </div>
      <div className="flex flex-col gap-1 text-[12px] text-muted-foreground">
        <span className="max-w-[180px] truncate font-medium text-foreground">
          {file ? file.name : "Image URL preview"}
        </span>
        {file && onClearFile && (
          <button
            type="button"
            onClick={onClearFile}
            className="inline-flex w-fit cursor-pointer items-center gap-1 rounded-[4px] border border-border px-2 py-0.5 text-[12px] text-foreground hover:bg-secondary"
          >
            <X className="h-3 w-3" />
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
