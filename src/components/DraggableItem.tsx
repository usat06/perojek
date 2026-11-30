import React, { useRef, useState } from 'react';
import { WidgetPosition } from '../types/pegboard';

interface DraggableItemProps {
  id: string;
  position: WidgetPosition;
  scale: number;
  stageWidth: number;
  stageHeight: number;
  canvasLeft: number;
  canvasTop: number;
  locked: boolean;
  isNarrow: boolean;
  zIndex: number;
  onFocus: () => void;
  onPositionChange: (pos: WidgetPosition) => void;
  className?: string;
  gripOffsetTop?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const DraggableItem: React.FC<DraggableItemProps> = ({
  position,
  scale,
  stageWidth,
  stageHeight,
  canvasLeft,
  canvasTop,
  locked,
  isNarrow,
  zIndex,
  onFocus,
  onPositionChange,
  className = '',
  gripOffsetTop = -14,
  style,
  children,
}) => {
  const itemRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleGripPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (locked || isNarrow || e.button !== 0) return;
    const el = itemRef.current;
    if (!el) return;

    e.preventDefault();
    e.stopPropagation();
    onFocus();

    const startX = e.clientX;
    const startY = e.clientY;
    const originX = position.x;
    const originY = position.y;
    let moved = false;

    const target = e.currentTarget;
    try {
      target.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture fails
    }

    const onMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 3) return;
      moved = true;
      setDragging(true);

      const rawX = originX + (ev.clientX - startX) / scale;
      const rawY = originY + (ev.clientY - startY) / scale;

      const minX = -canvasLeft - el.offsetWidth + 64;
      const maxX = stageWidth - canvasLeft - 64;
      const minY = 36 - canvasTop;
      const maxY = stageHeight - canvasTop - 92;

      const clampedX = Math.round(Math.max(minX, Math.min(maxX, rawX)));
      const clampedY = Math.round(Math.max(minY, Math.min(maxY, rawY)));
      onPositionChange({ x: clampedX, y: clampedY });
    };

    const onUp = () => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', onUp);
      target.removeEventListener('pointercancel', onUp);
      setDragging(false);
    };

    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', onUp);
    target.addEventListener('pointercancel', onUp);
  };

  return (
    <div
      ref={itemRef}
      onPointerDown={onFocus}
      style={{
        ...(isNarrow ? {} : { position: 'absolute', left: position.x, top: position.y, zIndex }),
        ...style,
      }}
      className={`group ${dragging ? 'opacity-90 scale-[1.01]' : ''} ${className}`}
    >
      {!locked && !isNarrow && (
        <div
          onPointerDown={handleGripPointerDown}
          style={{ top: gripOffsetTop }}
          title="Seret untuk memindahkan"
          className="absolute left-1/2 -translate-x-1/2 w-12 h-3.5 rounded bg-[#2c333d] border border-[#4a5462] opacity-0 group-hover:opacity-90 cursor-grab active:cursor-grabbing z-20 flex items-center justify-center gap-1 transition-opacity touch-none shadow-sm"
        >
          <span className="w-1 h-1 rounded-full bg-[#9aa4b2]" />
          <span className="w-1 h-1 rounded-full bg-[#9aa4b2]" />
          <span className="w-1 h-1 rounded-full bg-[#9aa4b2]" />
        </div>
      )}
      {children}
    </div>
  );
};
