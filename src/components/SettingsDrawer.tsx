import React, { useEffect, useState } from 'react';
import { Lock, RotateCcw, Unlock, X } from 'lucide-react';
import { THEME_PRESETS } from '../data/presets';
import { PegboardSettings, ThemePreset } from '../types/pegboard';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  settings: PegboardSettings;
  onUpdateSetting: <K extends keyof PegboardSettings>(key: K, value: PegboardSettings[K]) => void;
  onApplyPreset: (preset: ThemePreset) => void;
  onToggleLock: () => void;
  onRestoreAutoClock: () => void;
  onResetAll: () => void;
}

const COLOR_FIELDS: { key: keyof PegboardSettings; label: string }[] = [
  { key: 'bg', label: 'Latar pegboard' },
  { key: 'dot', label: 'Lubang titik' },
  { key: 'surface', label: 'Permukaan kartu' },
  { key: 'ink', label: 'Warna teks' },
  { key: 'accent', label: 'Aksen utama' },
  { key: 'timerBg', label: 'Unit timer' },
  { key: 'statBg', label: 'Kartu statistik' },
];

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  onClose,
  settings,
  onUpdateSetting,
  onApplyPreset,
  onToggleLock,
  onRestoreAutoClock,
  onResetAll,
}) => {
  const [armedReset, setArmedReset] = useState(false);

  useEffect(() => {
    if (!armedReset) return;
    const t = window.setTimeout(() => setArmedReset(false), 3000);
    return () => window.clearTimeout(t);
  }, [armedReset]);

  if (!open) return null;

  return (
    <aside
      aria-label="Pengaturan tampilan"
      className="fixed right-3.5 bottom-16 md:bottom-4 z-[900] w-[304px] max-w-[calc(100vw-28px)] max-h-[calc(100vh-80px)] overflow-y-auto rounded-xl bg-[#191d23] text-[#edf0f3] border-2 border-[#343b46] p-4 shadow-[0_18px_40px_rgba(0,0,0,0.8)]"
    >
      <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
        <h3 className="font-display text-xl font-bold uppercase tracking-wide m-0">
          Pengaturan Tampilan
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pengaturan"
          className="w-7 h-7 rounded bg-black/30 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Presets */}
      <div className="mt-3">
        <div className="text-[11px] font-bold uppercase tracking-wider opacity-60 mb-2">
          Tema Cepat
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset)}
              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-black/30 border border-white/10 hover:border-white/30 text-xs font-semibold text-left transition-colors"
            >
              <span className="truncate">{preset.name}</span>
              <span className="flex items-center gap-0.5 shrink-0">
                {preset.swatch.map((hex, i) => (
                  <span
                    key={i}
                    style={{ backgroundColor: hex }}
                    className="w-2.5 h-2.5 rounded-sm border border-black/50"
                  />
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Color pickers */}
      <div className="mt-3.5 pt-3 border-t border-white/10 flex flex-col gap-1.5">
        <div className="text-[11px] font-bold uppercase tracking-wider opacity-60 mb-0.5">
          Warna Kustom
        </div>
        {COLOR_FIELDS.map((field) => (
          <label
            key={field.key}
            className="flex items-center justify-between gap-3 py-0.5 text-xs font-semibold cursor-pointer"
          >
            <span>{field.label}</span>
            <input
              type="color"
              value={String(settings[field.key])}
              onChange={(e) => onUpdateSetting(field.key, e.target.value)}
              className="w-10 h-6 p-0.5 rounded bg-black/40 border border-white/20 cursor-pointer"
            />
          </label>
        ))}
      </div>

      {/* Actions */}
      <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onToggleLock}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-black/35 border border-white/15 hover:bg-white/10 text-xs font-bold transition-colors"
        >
          {settings.locked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          {settings.locked ? 'Buka kunci' : 'Kunci tampilan'}
        </button>

        <button
          type="button"
          onClick={onRestoreAutoClock}
          className="px-3 py-1.5 rounded-md bg-black/35 border border-white/15 hover:bg-white/10 text-xs font-bold transition-colors"
        >
          Jam & tanggal otomatis
        </button>

        <button
          type="button"
          onClick={() => {
            if (!armedReset) {
              setArmedReset(true);
              return;
            }
            setArmedReset(false);
            onResetAll();
          }}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-bold transition-colors ${
            armedReset
              ? 'bg-red-600 border-red-400 text-white'
              : 'bg-black/35 border-white/15 hover:bg-red-950/60 hover:border-red-500/50'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {armedReset ? 'Klik lagi untuk yakin' : 'Reset semua'}
        </button>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed opacity-60">
        Klik teks mana saja untuk mengedit. Seret batang pegangan di atas kartu untuk memindahkan
        posisi. Klik foto di papan untuk mengganti gambar.
      </p>
    </aside>
  );
};
