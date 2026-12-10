import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '@/utils/cn';

/** Product image that shows a neutral placeholder if the image fails to load. */
export function ImageWithFallback({ src, alt, className, ...rest }) {
  const [failedSrc, setFailedSrc] = useState(null);

  // Derived during render: no effect needed to "reset" when src changes.
  if (!src || failedSrc === src) {
    return (
      <div className={cn('grid place-items-center bg-slate-100 text-slate-400 dark:bg-slate-800', className)} role="img" aria-label={alt}>
        <ImageOff className="size-8" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={className}
      {...rest}
    />
  );
}
