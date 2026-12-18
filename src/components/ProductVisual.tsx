import { useEffect, useState } from 'react';
import type { Product } from '../data/catalog';

interface ProductVisualProps {
  product: Product;
  selectedVariantId?: string;
  className?: string;
  imgClassName?: string;
}

export function ProductVisual({
  product,
  selectedVariantId,
  className = '',
  imgClassName = '',
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [product.imageUrl]);

  if (product.svgStudioId === 'nocturne-sconce' && !product.imageUrl) {
    const isBronze = selectedVariantId === 'nocturne-black';
    const dishFill = isBronze ? '#45413B' : '#C9AE72';
    const dishHighlight = isBronze ? '#666057' : '#E6D29E';
    const dishShadow = isBronze ? '#282521' : '#8F7744';

    return (
      <div
        className={`relative w-full h-full flex items-center justify-center bg-[#EAEAE6] overflow-hidden select-none ${className}`}
        role="img"
        aria-label={`${product.name} studio architectural render`}
      >
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="wallLight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F3F3F0" />
              <stop offset="55%" stopColor="#E6E5E0" />
              <stop offset="100%" stopColor="#DAD9D3" />
            </linearGradient>
            <radialGradient id="haloGlow" cx="50%" cy="46%" r="42%">
              <stop offset="0%" stopColor="#FFF7E2" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#F7EAD0" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#E6E5E0" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="brassDish" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={dishShadow} />
              <stop offset="35%" stopColor={dishHighlight} />
              <stop offset="70%" stopColor={dishFill} />
              <stop offset="100%" stopColor={dishShadow} />
            </linearGradient>
            <radialGradient id="opalOrb" cx="42%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#F4F1E8" />
              <stop offset="100%" stopColor="#DFDBD0" />
            </radialGradient>
            <filter id="softDrop" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="8" dy="14" stdDeviation="12" floodColor="#1C1C1A" floodOpacity="0.16" />
            </filter>
          </defs>

          <rect width="400" height="300" fill="url(#wallLight)" />
          <ellipse cx="200" cy="142" rx="115" ry="105" fill="url(#haloGlow)" />

          <g filter="url(#softDrop)">
            <ellipse cx="200" cy="138" rx="68" ry="88" fill="url(#brassDish)" />
            <ellipse
              cx="200"
              cy="138"
              rx="65"
              ry="85"
              fill="none"
              stroke={dishHighlight}
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <ellipse
              cx="200"
              cy="138"
              rx="50"
              ry="65"
              fill="none"
              stroke={dishShadow}
              strokeOpacity="0.22"
              strokeWidth="0.9"
            />
            <ellipse
              cx="200"
              cy="138"
              rx="34"
              ry="44"
              fill="none"
              stroke={dishShadow}
              strokeOpacity="0.2"
              strokeWidth="0.9"
            />
          </g>

          <rect x="195" y="168" width="10" height="36" rx="2" fill={dishShadow} />
          <rect x="196" y="168" width="4" height="36" fill={dishHighlight} opacity="0.65" />

          <circle cx="200" cy="146" r="27" fill="url(#opalOrb)" />
          <circle
            cx="200"
            cy="146"
            r="27"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.7"
            strokeWidth="0.75"
          />
          <rect x="191" y="218" width="18" height="4" rx="1.5" fill={dishFill} />
        </svg>
      </div>
    );
  }

  if (!product.imageUrl || imgError) {
    return (
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center bg-[#EAEAE5] text-[#5C5C57] p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 border border-[#D4D3CC] flex items-center justify-center mb-3">
          <span className="font-serif text-xl text-[#141413]">n</span>
        </div>
        <span className="text-xs tracking-wide uppercase text-[#5C5C57]">{product.material}</span>
        <span className="font-serif text-lg text-[#141413] mt-1">{product.name}</span>
      </div>
    );
  }

  return (
    <img
      src={product.imageUrl}
      alt={`${product.name} — ${product.material}`}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`w-full h-full object-contain ${imgClassName}`}
    />
  );
}
