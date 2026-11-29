import type { LocationPhotoSpec } from '../data/galleries';
import { useLocationPhotos } from '../hooks/useLocationPhotos';
import { PhotoCarousel } from './PhotoCarousel';

interface ActivityCarouselProps {
  spec: LocationPhotoSpec | null;
  title: string;
  heightClass?: string;
  roundedClass?: string;
  compact?: boolean;
  bordered?: boolean;
  maxPhotos?: number;
}

/**
 * Dedicated per-activity Embla carousel that dynamically fetches real location
 * photos (Google Maps Places → Unsplash → Wikimedia Commons) matched to the
 * exact venue name, while enforcing zero duplicates within and across activities.
 */
export function ActivityCarousel({
  spec,
  title,
  heightClass = 'h-48 sm:h-52',
  roundedClass = 'rounded-xl',
  compact = false,
  bordered = false,
  maxPhotos = 4,
}: ActivityCarouselProps) {
  const { images, isLoading, containerRef } = useLocationPhotos(
    spec,
    maxPhotos
  );

  if (!spec) return null;

  return (
    <div ref={containerRef}>
      <PhotoCarousel
        images={images}
        title={title}
        heightClass={heightClass}
        roundedClass={roundedClass}
        compact={compact}
        bordered={bordered}
        isLoading={isLoading}
      />
    </div>
  );
}
