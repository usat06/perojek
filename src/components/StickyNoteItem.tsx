import React, { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { StickyNote, WidgetPosition } from '../types/pegboard';
import { EditableText } from './EditableText';

interface StickyNoteItemProps {
  note: StickyNote;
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
  onTextChange: (text: string) => void;
  onDelete: () => void;
}

export const StickyNoteItem: React.FC<StickyNoteItemProps> = ({
  note,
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
  onTextChange,
  onDelete,
}) => {
  const noteRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleTapeDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (locked || isNarrow || e.button !== 0) return;
    const el = noteRef.current;
    if (!el) return;

    e.preventDefault();
    e.stopPropagation();
    onFocus();

    const startX = e.clientX;
    const startY = e.clientY;
    const originX = note.x;
    const originY = note.y;
    let moved = false;

    const target = e.currentTarget;
    try {
      target.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    const onMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 3) return;
      moved = true;
      setDragging(true);

      const rawX = originX + (ev.clientX - startX) / scale;
      const rawY = originY + (ev.clientY - startY) / scale;
      const minX = -canvasLeft - el.offsetWidth + 50;
      const maxX = stageWidth - canvasLeft - 50;
      const minY = 36 - canvasTop;
      const maxY = stageHeight - canvasTop - 90;

      onPositionChange({
        x: Math.round(Math.max(minX, Math.min(maxX, rawX))),
        y: Math.round(Math.max(minY, Math.min(maxY, rawY))),
      });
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
      ref={noteRef}
      onPointerDown={onFocus}
      style={{
        ...(isNarrow
          ? {}
          : { position: 'absolute', left: note.x, top: note.y, zIndex }),
        backgroundColor: note.color,
        color: note.ink,
        transform: isNarrow ? undefined : `rotate(${note.rot}deg)`,
      }}
      className={`w-[136px] min-h-[108px] pt-5 px-2.5 pb-2.5 border-2 border-[#0c0e11] rounded-sm shadow-[4px_6px_0_rgba(0,0,0,0.65)] relative ${
        dragging ? 'opacity-90 scale-[1.02]' : ''
      }`}
    >
      {/* Duct / Gaffer tape strip */}
      <div
        onPointerDown={handleTapeDrag}
        title={locked ? undefined : 'Seret selotip untuk memindahkan'}
        className={`absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-4 bg-[#27272a]/90 border border-black/70 shadow-sm ${
          locked || isNarrow ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        } touch-none`}
      />

      {!locked && (
        <button
          type="button"
          onClick={onDelete}
          aria-label="Hapus catatan"
          className="absolute top-1 right-1 w-5 h-5 rounded flex items-center justify-center opacity-55 hover:opacity-100 hover:bg-black/15 transition-opacity"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      <EditableText
        as="div"
        value={note.text}
        onChange={onTextChange}
        locked={locked}
        singleLine={false}
        className="text-[13px] font-semibold leading-snug min-h-[64px] whitespace-pre-wrap break-words"
      />
    </div>
  );
};
