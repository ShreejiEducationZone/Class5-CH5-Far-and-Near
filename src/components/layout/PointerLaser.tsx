import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../context/AppContext';

export const PointerLaser: React.FC = () => {
  const { isPointerMode } = useAppContext();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!isPointerMode) {
      setPos(null);
      return;
    }

    const onMove = (e: PointerEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
    };

    const onLeave = () => {
      setPos(null);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [isPointerMode]);

  if (!isPointerMode || !pos) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        left: pos.x,
        top: pos.y,
        transform: 'translate(-50%, -50%)',
      }}
      className="pointer-events-none fixed z-[9999] w-4 h-4 rounded-full bg-rose-500 ring-4 ring-rose-400/35 shadow-[0_0_18px_rgba(244,63,94,0.8)]"
    />
  );
};
