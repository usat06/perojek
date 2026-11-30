import React from 'react';
import { Pause, Play, SkipForward } from 'lucide-react';
import { EditableText } from './EditableText';

interface FocusTimerWidgetProps {
  title: string;
  onTitleChange: (next: string) => void;
  mode: 'focus' | 'break';
  secondsLeft: number;
  running: boolean;
  focusMinutes: number;
  breakMinutes: number;
  sessionsToday: number;
  onToggleRun: () => void;
  onSelectMode: (mode: 'focus' | 'break') => void;
  onResetCurrent: () => void;
  onSkip: () => void;
  onFocusMinutesChange: (mins: number) => void;
  onBreakMinutesChange: (mins: number) => void;
  locked: boolean;
  timerBg: string;
  accent: string;
}

const pad2 = (n: number) => (n < 10 ? '0' : '') + n;

export const FocusTimerWidget: React.FC<FocusTimerWidgetProps> = ({
  title,
  onTitleChange,
  mode,
  secondsLeft,
  running,
  focusMinutes,
  breakMinutes,
  sessionsToday,
  onToggleRun,
  onSelectMode,
  onResetCurrent,
  onSkip,
  onFocusMinutesChange,
  onBreakMinutesChange,
  locked,
  timerBg,
  accent,
}) => {
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const activeLeds = sessionsToday > 0 && sessionsToday % 4 === 0 ? 4 : sessionsToday % 4;

  return (
    <div
      style={{ backgroundColor: timerBg }}
      className="w-[272px] rounded-xl border-2 border-[#343b46] p-3.5 shadow-[0_12px_28px_-6px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.08)]"
    >
      {/* Top plate with corner bolts & title */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 rounded-full border border-black/60"
            style={{ backgroundColor: running ? accent : '#475569' }}
          />
          <EditableText
            as="h2"
            value={title}
            onChange={onTitleChange}
            locked={locked}
            className="font-display text-lg font-bold uppercase tracking-wider leading-none"
          />
        </div>
        <span className="font-mono-tab text-[10px] font-semibold tracking-widest opacity-55">
          CHRONO
        </span>
      </div>

      {/* Recessed backlit LCD */}
      <div className="rounded-lg bg-[#0d1115] border-2 border-[#07090b] px-3 py-2.5 text-center shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)]">
        <div className="flex items-center justify-between text-[10px] font-mono-tab tracking-[0.2em] opacity-65 mb-0.5">
          <span>MODE</span>
          <span style={{ color: accent }} className="font-bold">
            {mode === 'focus' ? 'FOKUS' : 'REHAT'}
          </span>
        </div>
        <div className="font-mono-tab text-[46px] font-bold leading-none tracking-tight text-[#f1f5f9]">
          {pad2(mins)}:{pad2(secs)}
        </div>
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-3 gap-1.5 mt-2.5">
        <button
          type="button"
          onClick={() => onSelectMode('focus')}
          aria-pressed={mode === 'focus'}
          style={mode === 'focus' ? { backgroundColor: accent, color: '#ffffff' } : undefined}
          className={`py-1.5 rounded text-xs font-bold border border-black/50 transition-colors whitespace-nowrap ${
            mode === 'focus' ? '' : 'bg-black/30 hover:bg-white/10'
          }`}
        >
          Fokus
        </button>
        <button
          type="button"
          onClick={() => onSelectMode('break')}
          aria-pressed={mode === 'break'}
          style={mode === 'break' ? { backgroundColor: accent, color: '#ffffff' } : undefined}
          className={`py-1.5 rounded text-xs font-bold border border-black/50 transition-colors whitespace-nowrap ${
            mode === 'break' ? '' : 'bg-black/30 hover:bg-white/10'
          }`}
        >
          Rehat
        </button>
        <button
          type="button"
          onClick={onResetCurrent}
          className="py-1.5 rounded text-xs font-bold border border-black/50 bg-black/30 hover:bg-white/10 transition-colors whitespace-nowrap"
        >
          Ulang
        </button>
      </div>

      {/* Speaker grille + mechanical buttons */}
      <div className="flex items-center gap-2.5 mt-3">
        <div className="speaker-grille flex-1 h-11 rounded-md" aria-hidden="true" />
        <button
          type="button"
          onClick={onToggleRun}
          aria-label={running ? 'Jeda timer' : 'Mulai timer'}
          style={{ backgroundColor: accent }}
          className="w-11 h-11 rounded-full border-2 border-[#0c0e11] text-white flex items-center justify-center shadow-md hover:brightness-110 active:scale-95 transition shrink-0"
        >
          {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>
        <button
          type="button"
          onClick={onSkip}
          aria-label="Lewati sesi"
          className="w-9 h-9 rounded-full border-2 border-[#0c0e11] bg-[#343b46] text-white flex items-center justify-center shadow-md hover:bg-[#475569] active:scale-95 transition shrink-0"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      {/* Minutes input */}
      <div className="flex items-center gap-2 mt-3 text-[11px] font-semibold">
        <label htmlFor="focus-mins" className="opacity-75">
          Fokus
        </label>
        <input
          id="focus-mins"
          type="number"
          min={1}
          max={90}
          value={focusMinutes}
          onChange={(e) => {
            const v = Math.max(1, Math.min(90, Math.round(Number(e.target.value)) || 25));
            onFocusMinutesChange(v);
          }}
          className="w-11 h-6 rounded bg-black/40 border border-white/15 text-center font-mono-tab text-xs focus:outline-none focus:border-[var(--pb-accent)]"
        />
        <label htmlFor="break-mins" className="opacity-75 ml-1">
          Rehat
        </label>
        <input
          id="break-mins"
          type="number"
          min={1}
          max={60}
          value={breakMinutes}
          onChange={(e) => {
            const v = Math.max(1, Math.min(60, Math.round(Number(e.target.value)) || 5));
            onBreakMinutesChange(v);
          }}
          className="w-11 h-6 rounded bg-black/40 border border-white/15 text-center font-mono-tab text-xs focus:outline-none focus:border-[var(--pb-accent)]"
        />
        <span className="opacity-55">menit</span>
      </div>

      {/* Bottom LED session bar */}
      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-white/10 text-[11px] font-semibold">
        <span className="font-mono-tab opacity-80">{sessionsToday} sesi hari ini</span>
        <div className="flex items-center gap-1.5" aria-label={`${activeLeds} dari 4 siklus`}>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              style={{ backgroundColor: i < activeLeds ? accent : '#0c0e11' }}
              className="w-2.5 h-2.5 rounded-sm border border-white/20 transition-colors"
            />
          ))}
        </div>
      </div>
    </div>
  );
};
