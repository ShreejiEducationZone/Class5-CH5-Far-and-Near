import React, { useEffect, useRef, useState } from 'react';

const STAGE_WIDTH = 1280;
const STAGE_HEIGHT = 740;

export const StageScaler: React.FC<{
  children: React.ReactNode;
  zoomMultiplier?: number;
}> = ({ children, zoomMultiplier = 1 }) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const [layout, setLayout] = useState({ scale: 1, width: STAGE_WIDTH, height: STAGE_HEIGHT });

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
      const fit = Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT);
      const nextScale = fit * zoomMultiplier;
      setLayout({
        scale: nextScale,
        width: Math.max(STAGE_WIDTH, Math.ceil(width / nextScale)),
        height: Math.max(STAGE_HEIGHT, Math.ceil(height / nextScale)),
      });
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [zoomMultiplier]);

  return (
    <div
      ref={outerRef}
      className="relative w-full h-full flex items-center justify-center overflow-hidden"
    >
      <div
        style={{
          width: `${layout.width}px`,
          height: `${layout.height}px`,
          transform: `scale(${layout.scale})`,
          transformOrigin: 'center center',
        }}
        className="shrink-0 px-7 py-1.5 flex flex-col overflow-hidden"
      >
        {children}
      </div>
    </div>
  );
};
