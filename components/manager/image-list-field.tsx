"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { ImagePlus, Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

/**
 * Multi-image field for package galleries. Uploads to ImgBB when
 * NEXT_PUBLIC_IMGBB_KEY is set, otherwise accepts pasted URLs.
 */
export function ImageListField({
  value,
  onChange,
}: {
  value: { url: string }[];
  onChange: (next: { url: string }[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_KEY;

  const urls = value.map((item) => item.url).filter(Boolean);

  const addUrl = (url: string) => {
    const clean = url.trim();
    if (!clean) return;
    if (urls.includes(clean)) {
      toast.error("That image is already in the list");
      return;
    }
    onChange([...value, { url: clean }]);
    setDraft("");
  };

  const removeAt = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const upload = useCallback(
    async (file: File) => {
      if (!apiKey) {
        toast.error("Image upload is not configured — paste an image URL instead.");
        return;
      }
      setUploading(true);
      try {
        const body = new FormData();
        body.append("image", file);
        const res = await fetch(
          `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
          { method: "POST", body },
        );
        const json = await res.json();
        if (!res.ok || !json?.data?.url) {
          throw new Error(json?.error?.message || "Upload failed");
        }
        addUrl(json.data.url);
        toast.success("Image added");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apiKey, value],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (accepted: File[]) => {
      const file = accepted[0];
      if (file) void upload(file);
    },
    multiple: false,
    accept: { "image/*": [] },
    maxSize: 5 * 1024 * 1024,
    disabled: uploading,
  });

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink-800">
        Gallery images{" "}
        <span className="font-normal text-muted-foreground">
          (first image is the cover)
        </span>
      </p>

      {urls.length > 0 ? (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {value.map((item, index) =>
            item.url ? (
              <li
                key={`${item.url}-${index}`}
                className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-cream-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={`Gallery image ${index + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeAt(index)}
                  aria-label={`Remove image ${index + 1}`}
                  className="absolute right-1 top-1 rounded-md bg-ink-950/70 p-1 text-cream-50 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <X className="size-3.5" />
                </button>
                {index === 0 ? (
                  <span className="absolute bottom-1 left-1 rounded bg-burgundy-700 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-cream-50">
                    Cover
                  </span>
                ) : null}
              </li>
            ) : null,
          )}
        </ul>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <div
          {...getRootProps()}
          className={cn(
            "flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-cream-50 px-4 text-sm font-semibold text-ink-500 transition-colors hover:border-burgundy-400 hover:text-burgundy-600",
            isDragActive && "border-burgundy-500 bg-burgundy-50 text-burgundy-600",
            uploading && "pointer-events-none opacity-70",
          )}
        >
          <input {...getInputProps()} aria-label="Upload gallery image" />
          {uploading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ImagePlus className="size-4" />
          )}
          Upload
        </div>

        <div className="flex min-w-0 flex-1 gap-2">
          <input
            type="url"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addUrl(draft);
              }
            }}
            placeholder="https://example.com/photo.jpg"
            aria-label="Image URL"
            className="h-10 w-full min-w-0 rounded-lg border border-input bg-card px-3.5 text-sm shadow-soft placeholder:text-ink-400 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
          />
          <button
            type="button"
            onClick={() => addUrl(draft)}
            className="h-10 shrink-0 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-ink-800 transition-colors hover:bg-cream-100"
          >
            Add
          </button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {apiKey
          ? "Click to upload (max 5 MB) or paste a direct image URL."
          : "Upload isn't configured (no IMGBB key) — paste direct image URLs."}
      </p>
    </div>
  );
}
