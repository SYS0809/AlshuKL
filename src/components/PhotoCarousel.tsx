import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { GalleryImage } from '../types/trip';
import { ResilientImage } from './ResilientImage';

interface PhotoCarouselProps {
  images: GalleryImage[];
  title: string;
  heightClass?: string;
  roundedClass?: string;
  compact?: boolean;
  bordered?: boolean;
}

export function PhotoCarousel({
  images,
  title,
  heightClass = 'h-48 sm:h-52',
  roundedClass = 'rounded-xl',
  compact = false,
  bordered = false,
}: PhotoCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeImages = images.length > 0 ? images : [];
  const total = safeImages.length;
  const firstSrc = safeImages[0]?.src ?? '';

  useEffect(() => {
    setActiveIndex(0);
    if (scrollerRef.current) {
      scrollerRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [firstSrc, total]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % Math.max(1, total));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + Math.max(1, total)) % Math.max(1, total));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, total]);

  if (total === 0) return null;

  function scrollToSlide(index: number) {
    const clamped = ((index % total) + total) % total;
    setActiveIndex(clamped);
    const el = scrollerRef.current;
    if (el) {
      el.scrollTo({
        left: el.clientWidth * clamped,
        behavior: 'smooth',
      });
    }
  }

  function handleScroll() {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== activeIndex && next >= 0 && next < total) {
      setActiveIndex(next);
    }
  }

  const currentImage = safeImages[activeIndex] ?? safeImages[0];

  return (
    <>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={`${title} photo gallery`}
        className={`relative group overflow-hidden bg-[#F4F4F4] select-none ring-1 ring-inset ring-black/[0.08] ${
          bordered ? 'border border-black/[0.08]' : ''
        } ${roundedClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className={`flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar ${heightClass}`}
        >
          {safeImages.map((img, idx) => (
            <div
              key={`${img.src}-${idx}`}
              className="relative w-full h-full shrink-0 snap-center cursor-zoom-in overflow-hidden"
              onClick={() => {
                setActiveIndex(idx);
                setLightboxOpen(true);
              }}
            >
              <ResilientImage
                src={img.src}
                alt={img.alt}
                fallbackTitle={title}
                className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015] ${img.objectPosition ?? 'object-center'}`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
              />
              <div
                className={`pointer-events-none absolute inset-x-0 px-3 flex items-end justify-between gap-2 ${
                  total > 1 ? 'bottom-6' : 'bottom-2.5'
                }`}
              >
                <p
                  className={`text-white/95 font-medium tracking-[-0.01em] drop-shadow-xs truncate ${
                    compact ? 'text-[11.5px]' : 'text-xs'
                  }`}
                >
                  {img.caption}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Frosted Counter (multi-slide only) + Tactile Expand Trigger */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
          {total > 1 && (
            <span className="px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-white text-[11px] font-semibold tabular-nums">
              {activeIndex + 1} / {total}
            </span>
          )}
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Expand ${title} photo`}
            className="w-7 h-7 rounded-full bg-white/90 hover:bg-white text-[#181818] flex items-center justify-center shadow-[0_1px_4px_rgba(0,0,0,0.18)] cursor-pointer transition-[transform,background-color] duration-150 active:scale-90"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Prev / Next Controls */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1)}
              aria-label={`Previous ${title} photo`}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/92 hover:bg-white text-[#181818] shadow-[0_2px_8px_rgba(0,0,0,0.16)] flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-[opacity,transform,background-color] duration-150 cursor-pointer active:scale-90"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1)}
              aria-label={`Next ${title} photo`}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/92 hover:bg-white text-[#181818] shadow-[0_2px_8px_rgba(0,0,0,0.16)] flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-[opacity,transform,background-color] duration-150 cursor-pointer active:scale-90"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Tactile Pagination Dots */}
        {total > 1 && (
          <div
            className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-1.5 z-10"
            role="tablist"
            aria-label={`${title} slides`}
          >
            {safeImages.map((img, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={`${img.caption}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show photo ${idx + 1} of ${total}`}
                  onClick={() => scrollToSlide(idx)}
                  className={`rounded-full transition-all duration-200 cursor-pointer ${
                    active
                      ? 'w-4 h-1.5 bg-white shadow-xs'
                      : 'w-1.5 h-1.5 bg-white/55 hover:bg-white/90'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo viewer`}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="flex items-center justify-between gap-4 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              {total > 1 && (
                <p className="text-xs font-medium text-white/70 tabular-nums">
                  {activeIndex + 1} / {total}
                </p>
              )}
              <h3 className="text-sm sm:text-base font-semibold tracking-[-0.015em] truncate">
                {title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo viewer"
              className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/22 active:scale-90 text-white flex items-center justify-center transition-[background-color,transform] duration-150 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center my-3 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={currentImage.src}
              alt={currentImage.alt}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
            />

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + total) % total)
                  }
                  aria-label="Previous photo"
                  className="absolute left-1 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/92 hover:bg-white active:scale-90 text-[#181818] flex items-center justify-center shadow-lg transition-[transform,background-color] duration-150 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % total)}
                  aria-label="Next photo"
                  className="absolute right-1 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/92 hover:bg-white active:scale-90 text-[#181818] flex items-center justify-center shadow-lg transition-[transform,background-color] duration-150 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          <div
            className="flex flex-col items-center gap-3 pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs sm:text-sm text-white/90 text-center max-w-2xl">
              {currentImage.caption}
            </p>
            {total > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1">
                {safeImages.map((img, idx) => (
                  <button
                    key={`thumb-${img.src}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Select photo ${idx + 1}`}
                    className={`w-14 h-10 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition-all duration-150 ${
                      idx === activeIndex
                        ? 'border-[#FF385C] scale-105'
                        : 'border-white/25 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${img.objectPosition ?? 'object-center'}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
