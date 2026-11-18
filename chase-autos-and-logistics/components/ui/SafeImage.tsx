import { cn } from "@/lib/utils";

/**
 * Lightweight image wrapper. Uses a native <img> so that both remote CDN URLs
 * and local data URLs (dev fallback) render without extra configuration.
 */
export function SafeImage({
  src,
  alt,
  className,
  sizes,
  priority,
}: {
  src?: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (!src) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-navy-100 to-navy-200 text-navy-400",
          className
        )}
      >
        <span className="text-xs font-medium uppercase tracking-wide">
          Chase Autos and Logistics
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      className={cn("object-cover", className)}
    />
  );
}
