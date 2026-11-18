"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";

export function ImageUploader({
  images,
  onChange,
  folder = "chase-autos-and-logistics",
}: {
  images: string[];
  onChange: (images: string[]) => void;
  folder?: string;
}) {
  const { success, error: toastError } = useToast();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function update(index: number, value: string) {
    const next = [...images];
    next[index] = value;
    onChange(next);
  }

  function addEmpty() {
    onChange([...images, ""]);
  }

  function remove(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      const result = await apiFetch<{ url: string }>("/api/upload", {
        method: "POST",
        body: form,
      });
      if (result?.url) {
        onChange([...images, result.url]);
        success("Image uploaded.");
      } else {
        toastError("Upload did not return a URL.");
      }
    } catch (err) {
      toastError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={addEmpty}>
          <Plus className="h-4 w-4" /> Add image URL
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {uploading ? "Uploading…" : "Upload file"}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) handleUpload(file);
          }}
        />
      </div>

      {images.length === 0 ? (
        <div className="flex items-center gap-2 rounded-xl border border-dashed border-navy-200 bg-navy-50/50 px-4 py-6 text-sm text-navy-400">
          <ImagePlus className="h-4 w-4" />
          No images yet. Add an image URL or upload a file.
        </div>
      ) : (
        <ul className="space-y-3">
          {images.map((url, index) => (
            <li
              key={index}
              className="flex items-start gap-3 rounded-xl border border-navy-100 bg-white p-3"
            >
              <SafeImage
                src={url || undefined}
                alt={`Image ${index + 1}`}
                className="h-16 w-16 shrink-0 rounded-lg"
              />
              <div className="flex-1">
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-300" />
                  <input
                    className="input pl-9"
                    placeholder="https://…"
                    value={url}
                    onChange={(event) => update(index, event.target.value)}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => remove(index)}
                className="mt-1 rounded-lg p-2 text-navy-400 transition hover:bg-red-50 hover:text-brand-red"
                aria-label="Remove image"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
