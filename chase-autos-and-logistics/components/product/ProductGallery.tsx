"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const gallery = images.filter(Boolean);
  const [active, setActive] = useState(0);
  const current = gallery[active];

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-navy-100 bg-navy-50">
        {current ? (
          <SafeImage
            src={current}
            alt={alt}
            priority
            className="h-full w-full"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-navy-300">
            <ImageOff className="h-10 w-10" />
            <span className="text-xs font-medium uppercase tracking-wide">
              No image available
            </span>
          </div>
        )}
      </div>

      {gallery.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {gallery.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1}`}
              aria-current={index === active}
              className={cn(
                "relative aspect-square overflow-hidden rounded-xl border-2 bg-navy-50 transition",
                index === active
                  ? "border-brand-red"
                  : "border-transparent hover:border-navy-300"
              )}
            >
              <SafeImage
                src={src}
                alt={`${alt} thumbnail ${index + 1}`}
                className="h-full w-full"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
