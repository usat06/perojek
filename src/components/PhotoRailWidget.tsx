import React, { useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { EditableText } from './EditableText';

interface PhotoRailWidgetProps {
  photos: (string | null)[];
  captions: [string, string, string];
  onPhotoUpload: (index: number, dataUrl: string) => void;
  onCaptionChange: (index: number, next: string) => void;
  locked: boolean;
  accent: string;
  onNotify: (msg: string) => void;
}

const DEFAULT_ARTS = [
  // 0: Mountain peak night
  (accent: string) => (
    <svg viewBox="0 0 100 80" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="p0g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor={accent} />
        </linearGradient>
      </defs>
      <rect width="100" height="80" fill="url(#p0g)" />
      <circle cx="76" cy="22" r="9" fill="#f8fafc" opacity="0.85" />
      <polygon points="0,80 28,36 52,60 72,26 100,80" fill="#1e293b" />
      <polygon points="0,80 20,56 44,72 68,46 100,80" fill="#090d14" />
    </svg>
  ),
  // 1: Mechanical gear & espresso
  (accent: string) => (
    <svg viewBox="0 0 100 80" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
      <rect width="100" height="80" fill="#18181b" />
      <circle cx="50" cy="40" r="24" fill="none" stroke={accent} strokeWidth="6" strokeDasharray="8 5" />
      <circle cx="50" cy="40" r="14" fill="#27272a" stroke="#e4e4e7" strokeWidth="2.5" />
      <circle cx="50" cy="40" r="5" fill={accent} />
    </svg>
  ),
  // 2: Asphalt highway horizon
  (accent: string) => (
    <svg viewBox="0 0 100 80" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
      <rect width="100" height="44" fill="#1e293b" />
      <circle cx="50" cy="44" r="16" fill={accent} opacity="0.9" />
      <rect y="44" width="100" height="36" fill="#0f172a" />
      <polygon points="44,44 56,44 82,80 18,80" fill="#27272a" />
      <line x1="50" y1="48" x2="50" y2="78" stroke="#facc15" strokeWidth="2.2" strokeDasharray="5 4" />
    </svg>
  ),
];

const FRAME_OFFSETS = [
  { rot: '-4deg', top: '2px' },
  { rot: '2.5deg', top: '12px' },
  { rot: '-2deg', top: '4px' },
];

export const PhotoRailWidget: React.FC<PhotoRailWidgetProps> = ({
  photos,
  captions,
  onPhotoUpload,
  onCaptionChange,
  locked,
  accent,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const triggerUpload = (index: number) => {
    if (locked) {
      onNotify('Buka kunci tampilan dulu untuk mengganti foto.');
      return;
    }
    setActiveIndex(index);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 440;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          onPhotoUpload(activeIndex, canvas.toDataURL('image/jpeg', 0.82));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="w-[274px] h-[176px] relative select-none">
      {/* Steel cable */}
      <svg
        viewBox="0 0 274 28"
        width="274"
        height="28"
        fill="none"
        className="absolute left-0 top-0 pointer-events-none"
      >
        <path d="M4 5 Q137 26 270 5" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="5" cy="5" r="3" fill="#94a3b8" />
        <circle cx="269" cy="5" r="3" fill="#94a3b8" />
      </svg>

      {/* 3 photo frames */}
      <div className="absolute left-1 right-1 top-3 flex justify-between">
        {[0, 1, 2].map((idx) => {
          const uploaded = photos[idx];
          const offset = FRAME_OFFSETS[idx];

          return (
            <figure
              key={idx}
              style={{ transform: `rotate(${offset.rot}) translateY(${offset.top})` }}
              className="m-0 w-[84px] p-1.5 pb-1.5 bg-[#232931] border-2 border-[#0c0e11] rounded shadow-[3px_4px_0_rgba(0,0,0,0.65)] relative"
            >
              {/* Metallic binder clip */}
              <div
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-3.5 h-4 rounded-sm bg-[#64748b] border border-[#0c0e11] flex items-center justify-center"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#15181c]" />
              </div>

              <button
                type="button"
                onClick={() => triggerUpload(idx)}
                title={locked ? 'Tampilan terkunci' : 'Klik untuk ganti foto'}
                className={`group/photo relative block w-full h-[64px] border border-[#0c0e11] overflow-hidden bg-[#111418] p-0 ${
                  locked ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                {uploaded ? (
                  <img
                    src={uploaded}
                    alt={captions[idx]}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  DEFAULT_ARTS[idx](accent)
                )}
                {!locked && (
                  <span className="absolute inset-0 bg-black/55 opacity-0 group-hover/photo:opacity-100 flex items-center justify-center transition-opacity">
                    <Camera className="w-4 h-4 text-white" />
                  </span>
                )}
              </button>

              <EditableText
                as="figcaption"
                value={captions[idx]}
                onChange={(next) => onCaptionChange(idx, next)}
                locked={locked}
                className="font-mono-tab text-[11px] font-medium text-center mt-1.5 block truncate opacity-85"
              />
            </figure>
          );
        })}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        hidden
      />
    </div>
  );
};
