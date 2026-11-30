import { useState } from 'react';
import { Code2 } from 'lucide-react';

interface FallbackImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export default function FallbackImage({
  src,
  alt,
  fallbackTitle,
  className = '',
}: FallbackImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center bg-[#121510] dot-grid-pattern text-center p-6 ${className}`}
      >
        <div className="w-12 h-12 rounded-xl bg-[#C8FF24]/12 border border-[#C8FF24]/30 flex items-center justify-center text-[#C8FF24] mb-3">
          <Code2 className="w-5 h-5" aria-hidden="true" />
        </div>
        <span className="font-display text-sm font-medium text-white/80 max-w-[220px]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
