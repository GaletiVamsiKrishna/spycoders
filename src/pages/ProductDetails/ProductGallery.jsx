import { useState } from 'react';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { cn } from '@/utils/cn';

/** Main image + thumbnails. The selected index is simple local UI state. */
export function ProductGallery({ images, title }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <ImageWithFallback src={images[selectedIndex]} alt={title} className="size-full object-contain" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setSelectedIndex(index)} // passing an argument to a handler
              aria-label={`Show image ${index + 1}`}
              aria-current={index === selectedIndex}
              className={cn(
                'size-16 overflow-hidden rounded-md border-2 bg-white p-1 dark:bg-slate-900',
                index === selectedIndex ? 'border-brand-600' : 'border-slate-200 hover:border-slate-400 dark:border-slate-700',
              )}
            >
              <ImageWithFallback src={image} alt="" className="size-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
