import { useState } from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Displays ONLY Flower Flower's logo from /public/logo-flowerflower.png,
 * with a refined editorial Fraunces typographic fallback if the file is not added yet.
 */
export function BrandLogo({
  variant = 'dark',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const heightClass =
    size === 'sm' ? 'h-9' : size === 'lg' ? 'h-14' : 'h-11';

  const primaryTextColor = variant === 'light' ? 'text-ff-bg' : 'text-ff-vino';
  const secondaryTextColor =
    variant === 'light' ? 'text-ff-blush/80' : 'text-ff-muted';
  const dividerColor =
    variant === 'light' ? 'bg-ff-coral/70' : 'bg-ff-coral';

  if (!imgFailed) {
    return (
      <span className={`inline-flex items-center ${className}`}>
        <img
          src="/logo-flowerflower.png"
          alt="Florería Flower Flower"
          className={`${heightClass} w-auto object-contain ${
            variant === 'light' ? 'brightness-0 invert' : ''
          }`}
          onError={() => setImgFailed(true)}
        />
      </span>
    );
  }

  const titleSize =
    size === 'sm'
      ? 'text-xl'
      : size === 'lg'
        ? 'text-3xl'
        : 'text-2xl';

  return (
    <span className={`inline-flex flex-col leading-none select-none ${className}`}>
      <span
        className={`font-serif italic font-semibold tracking-tight ${titleSize} ${primaryTextColor}`}
      >
        Flower Flower
      </span>
      <span className="mt-1 flex items-center gap-1.5">
        <span className={`h-[1.5px] w-4 rounded-full ${dividerColor}`} />
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.22em] ${secondaryTextColor}`}
        >
          Distribuidor Floral
        </span>
      </span>
    </span>
  );
}
