import { useCallback, useEffect, useMemo, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { GalleryImage } from '../types/trip';
import { deduplicateGalleryImages } from '../hooks/useLocationPhotos';
import { ResilientImage } from './ResilientImage';

export interface PhotoCarouselProps {
  images: GalleryImage[];
  title: string;
  heightClass?: string;
  roundedClass?: string;
  compact?: boolean;
  bordered?: boolean;
  isLoading?: boolean;
}

function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  return url.startsWith('https://') || url.startsWith('http://');
}

export function PhotoCarousel({
  images,
  title,
  heightClass = 'h-48 sm:h-52',
  roundedClass = 'rounded-xl',
  compact = false,
  bordered = false,
  isLoading = false,
}: PhotoCarouselProps) {
  // Defensive per-activity deduplication so no carousel can ever render duplicate photos
  const safeImages = useMemo(
    () => deduplicateGalleryImages(images, undefined, 8),
    [images]
  );
  const total = safeImages.length;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: total > 1,
    align: 'start',
    skipSnaps: false,
    dragFree: false,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setActiveIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  // Re-initialize Embla cleanly whenever the resolved image list changes
  const slidesSignature = safeImages.map((img) => img.src).join('|');
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
    emblaApi.scrollTo(0, true);
    setActiveIndex(0);
  }, [emblaApi, slidesSignature]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => {
          const next = (prev + 1) % Math.max(1, total);
          emblaApi?.scrollTo(next);
          return next;
        });
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => {
          const next = (prev - 1 + Math.max(1, total)) % Math.max(1, total);
          emblaApi?.scrollTo(next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, total, emblaApi]);

  if (isLoading && total === 0) {
    return (
      <div
        aria-label={`Loading ${title} photos`}
        className={`relative overflow-hidden bg-[#F2F2F2] ring-1 ring-inset ring-black/[0.06] ${
          bordered ? 'border border-black/[0.08]' : ''
        } ${roundedClass} ${heightClass}`}
      >
        <div className="w-full h-full animate-pulse bg-gradient-to-r from-[#EFEFEF] via-[#F8F8F8] to-[#EFEFEF]" />
        <span className="sr-only">Loading location photos for {title}</span>
      </div>
    );
  }

  if (total === 0) return null;

  const scrollPrev = () => {
    if (emblaApi) {
      emblaApi.scrollPrev();
    } else {
      setActiveIndex((prev) => (prev - 1 + total) % total);
    }
  };

  const scrollNext = () => {
    if (emblaApi) {
      emblaApi.scrollNext();
    } else {
      setActiveIndex((prev) => (prev + 1) % total);
    }
  };

  const scrollToSlide = (index: number) => {
    const clamped = ((index % total) + total) % total;
    setActiveIndex(clamped);
    emblaApi?.scrollTo(clamped);
  };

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
        {/* Embla Carousel Viewport */}
        <div ref={emblaRef} className={`overflow-hidden ${heightClass}`}>
          <div className="flex h-full touch-pan-y">
            {safeImages.map((img, idx) => (
              <div
                key={`${img.src}-${idx}`}
                className="relative flex-[0_0_100%] min-w-0 h-full cursor-zoom-in overflow-hidden"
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
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/72 via-black/28 to-transparent"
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
                  {img.attributionName && (
                    <span className="shrink-0 text-[10px] text-white/75 truncate max-w-[42%]">
                      {img.attributionName}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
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
              onClick={scrollPrev}
              aria-label={`Previous ${title} photo`}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/92 hover:bg-white text-[#181818] shadow-[0_2px_8px_rgba(0,0,0,0.16)] flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-[opacity,transform,background-color] duration-150 cursor-pointer active:scale-90"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={scrollNext}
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
                  key={`${img.src}-dot-${idx}`}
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
                  onClick={() => scrollToSlide(activeIndex - 1)}
                  aria-label="Previous photo"
                  className="absolute left-1 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/92 hover:bg-white active:scale-90 text-[#181818] flex items-center justify-center shadow-lg transition-[transform,background-color] duration-150 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSlide(activeIndex + 1)}
                  aria-label="Next photo"
                  className="absolute right-1 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/92 hover:bg-white active:scale-90 text-[#181818] flex items-center justify-center shadow-lg transition-[transform,background-color] duration-150 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          <div
            className="flex flex-col items-center gap-2.5 pb-[env(safe-area-inset-bottom)]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs sm:text-sm text-white/90 text-center max-w-2xl">
              {currentImage.caption}
              {currentImage.attributionName && (
                <span className="text-white/60">
                  {' · '}
                  {isSafeHttpUrl(currentImage.attributionUrl) ? (
                    <a
                      href={currentImage.attributionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-white"
                    >
                      {currentImage.attributionName}
                    </a>
                  ) : (
                    currentImage.attributionName
                  )}
                </span>
              )}
            </p>
            {total > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1">
                {safeImages.map((img, idx) => (
                  <button
                    key={`thumb-${img.src}-${idx}`}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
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
