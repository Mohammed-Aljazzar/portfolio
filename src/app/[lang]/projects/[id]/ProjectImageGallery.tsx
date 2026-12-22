"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

type ProjectImageGalleryProps = {
  coverImage?: string;
  galleryImages?: string[];
  title: string;
  language: "ar" | "en";
};

export default function ProjectImageGallery({
  coverImage,
  galleryImages = [],
  title,
  language,
}: ProjectImageGalleryProps) {
  const images = useMemo(
    () => Array.from(new Set([coverImage, ...galleryImages].filter(Boolean))) as string[],
    [coverImage, galleryImages]
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const isRTL = language === "ar";
  const activeImage = activeIndex === null ? null : images[activeIndex];

  const close = () => setActiveIndex(null);
  const previous = () => setActiveIndex((index) => index === null ? null : (index - 1 + images.length) % images.length);
  const next = () => setActiveIndex((index) => index === null ? null : (index + 1) % images.length);

  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") isRTL ? next() : previous();
      if (event.key === "ArrowRight") isRTL ? previous() : next();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, isRTL, images.length]);

  if (!images.length) return null;

  const imageButton = (imageUrl: string, index: number, className: string, priority = false) => (
    <button
      type="button"
      key={imageUrl}
      onClick={() => setActiveIndex(index)}
      className={`group relative block w-full overflow-hidden bg-slate-950 text-start focus:outline-hidden focus-visible:ring-2 focus-visible:ring-teal-400 ${className}`}
      aria-label={language === "ar" ? `تكبير الصورة ${index + 1}` : `Expand image ${index + 1}`}
    >
      <Image
        src={imageUrl}
        alt={`${title} — ${language === "ar" ? `صورة ${index + 1}` : `screenshot ${index + 1}`}`}
        fill
        priority={priority}
        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
        sizes={index === 0 ? "(max-width: 1200px) 100vw, 1000px" : "(max-width: 768px) 100vw, 500px"}
      />
      <span className="absolute inset-0 grid place-items-center bg-slate-950/0 transition-colors duration-200 group-hover:bg-slate-950/35">
        <span className="grid h-11 w-11 scale-90 place-items-center rounded-full border border-white/70 bg-slate-950/55 text-white opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100">
          <Expand className="h-5 w-5" />
        </span>
      </span>
    </button>
  );

  return (
    <>
      <div className="space-y-4">
        {imageButton(images[0], 0, "aspect-[16/9] rounded-2xl border border-slate-200/80 shadow-sm dark:border-slate-800", true)}
        {images.length > 1 && (
          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            {images.slice(1).map((imageUrl, index) =>
              imageButton(imageUrl, index + 1, "aspect-[16/10] rounded-xl border border-slate-200/80 dark:border-slate-800")
            )}
          </div>
        )}
      </div>

      {activeImage && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === "ar" ? "عرض الصورة بحجم مكبر" : "Expanded image view"}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-sm sm:p-8"
          onClick={close}
        >
          <div className="relative flex h-full w-full max-w-7xl items-center justify-center" onClick={(event) => event.stopPropagation()}>
            <Image
              src={activeImage}
              alt={`${title} — ${language === "ar" ? `صورة ${activeIndex + 1}` : `screenshot ${activeIndex + 1}`}`}
              fill
              priority
              sizes="100vw"
              className="object-contain"
            />

            <button
              type="button"
              onClick={close}
              className="absolute right-0 top-0 grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-slate-950/70 text-white transition hover:border-teal-300 hover:text-teal-200"
              aria-label={language === "ar" ? "إغلاق العرض" : "Close image viewer"}
            >
              <X className="h-5 w-5" />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={isRTL ? next : previous}
                  className="absolute left-0 grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-slate-950/70 text-white transition hover:border-teal-300 hover:text-teal-200 sm:-left-3"
                  aria-label={language === "ar" ? "الصورة السابقة" : "Previous image"}
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={isRTL ? previous : next}
                  className="absolute right-0 grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-slate-950/70 text-white transition hover:border-teal-300 hover:text-teal-200 sm:-right-3"
                  aria-label={language === "ar" ? "الصورة التالية" : "Next image"}
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <p className="absolute bottom-0 rounded-full bg-slate-950/75 px-3 py-1.5 text-xs font-medium text-white">
              {activeIndex + 1} / {images.length}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
