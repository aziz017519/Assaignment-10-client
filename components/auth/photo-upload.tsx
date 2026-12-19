"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { ImagePlus, Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

/**
 * Optional photo field: picks an image, uploads it to ImgBB when
 * NEXT_PUBLIC_IMGBB_KEY is configured, and reports the hosted URL back.
 * When no key is set the user can paste a direct image URL instead.
 */
export function PhotoUpload({
  value,
  onChange,
  label = "Profile photo",
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_KEY;

  const upload = useCallback(
    async (file: File) => {
      if (!apiKey) {
        toast.error(
          "Image upload is not configured yet — paste an image URL instead."
        );
        return;
      }
      setUploading(true);
      try {
        const body = new FormData();
        body.append("image", file);
        const res = await fetch(
          `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
          { method: "POST", body }
        );
        const json = await res.json();
        if (!res.ok || !json?.data?.url) {
          throw new Error(json?.error?.message || "Upload failed");
        }
        onChange(json.data.url);
        toast.success("Photo uploaded");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Photo upload failed"
        );
      } finally {
        setUploading(false);
      }
    },
    [apiKey, onChange]
  );

  const onDrop = useCallback(
    (accepted: File[]) => {
      const file = accepted[0];
      if (file) void upload(file);
    },
    [upload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: { "image/*": [] },
    maxSize: 5 * 1024 * 1024,
    disabled: uploading,
  });

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-ink-800">{label}</p>

      <div className="flex items-start gap-3">
        <div
          {...getRootProps()}
          className={cn(
            "relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-input bg-cream-50 text-ink-400 transition-colors hover:border-burgundy-400 hover:text-burgundy-600",
            isDragActive && "border-burgundy-500 bg-burgundy-50 text-burgundy-600",
            uploading && "pointer-events-none opacity-70"
          )}
        >
          <input {...getInputProps()} aria-label="Upload a photo" />
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Selected" className="h-full w-full object-cover" />
          ) : uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <ImagePlus className="h-5 w-5" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="h-10 w-full rounded-lg border border-input bg-card px-3.5 text-sm shadow-soft placeholder:text-ink-400 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
          />
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Click to upload (max 5 MB) or paste an image URL.
            </p>
            {value ? (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-destructive hover:underline"
              >
                <X className="h-3.5 w-3.5" /> Remove
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
