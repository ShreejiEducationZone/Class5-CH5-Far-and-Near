import React, { useState } from 'react';
import { ImageIcon } from 'lucide-react';

/**
 * A replaceable illustration slot.
 * Drop the file at `src` (inside public/) and it renders automatically.
 * Until then a labelled placeholder is shown, so no broken image icon appears.
 */
export const ImageSlot: React.FC<{
  src: string;
  alt: string;
  caption?: string;
  height?: number;
  className?: string;
}> = ({ src, alt, caption, height = 120, className = '' }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`w-full ${className}`}>
      {failed ? (
        <div
          className="w-full rounded-2xl border-2 border-dashed border-slate-300 bg-white/70 flex flex-col items-center justify-center text-center px-4 gap-1"
          style={{ height }}
          aria-label={`Image placeholder: ${alt}`}
        >
          <ImageIcon size={20} className="text-slate-400" />
          <span className="text-[11px] font-semibold text-slate-500">{caption ?? alt}</span>
          <span className="text-[10px] font-mono text-slate-400">{src}</span>
        </div>
      ) : (
        <div className="relative w-full rounded-2xl overflow-hidden border border-gray-200 bg-white" style={{ height }}>
          <img
            src={src}
            alt={alt}
            className="w-full h-full object-cover"
            onError={() => setFailed(true)}
          />
          {caption && (
            <span className="absolute bottom-1.5 left-2 text-[10px] font-semibold text-white/90 bg-black/35 px-2 py-0.5 rounded-full">
              {caption}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
