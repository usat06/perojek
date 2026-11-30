import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  Calendar as CalendarIcon,
  FileText,
  Folder,
  Headphones,
  Image as ImageIcon,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  Plus,
  Settings,
  StickyNote as StickyIcon,
  Trash2,
  Unlock,
  Wrench,
} from 'lucide-react';
import { CalendarWidget } from './components/CalendarWidget';
import { DraggableItem } from './components/DraggableItem';
import { EditableText } from './components/EditableText';
import { FocusTimerWidget } from './components/FocusTimerWidget';
import { PhotoRailWidget } from './components/PhotoRailWidget';
import { SettingsDrawer } from './components/SettingsDrawer';
import { StickyNoteItem } from './components/StickyNoteItem';
import { TodoBoardWidget } from './components/TodoBoardWidget';
import {
  CompassCrestSvg,
  LoftWindowSvg,
  ToolShelfSvg,
} from './components/WorkshopIllustrations';
import {
  createDefaultState,
  DEFAULT_POSITIONS,
  DEFAULT_TEXT,
  STICKY_PALETTE,
  STORAGE_KEY,
} from './data/presets';
import { PegboardSettings, PegboardState, ThemePreset, WidgetPosition } from './types/pegboard';

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const pad2 = (n: number) => (n < 10 ? '0' : '') + n;
const getTodayKey = (d = new Date()) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

function loadInitialState(): PegboardState {
  const def = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw) as Partial<PegboardState>;
    return {
      ...def,
      ...parsed,
      set: { ...def.set, ...(parsed.set ?? {}) },
      pos: { ...def.pos, ...(parsed.pos ?? {}) },
      text: { ...def.text, ...(parsed.text ?? {}) },
      stats: { ...def.stats, ...(parsed.stats ?? {}) },
      photos: Array.isArray(parsed.photos) && parsed.photos.length === 3 ? parsed.photos : def.photos,
      todos: Array.isArray(parsed.todos) ? parsed.todos : def.todos,
      agenda: Array.isArray(parsed.agenda) ? parsed.agenda : def.agenda,
      stickies: Array.isArray(parsed.stickies) ? parsed.stickies : def.stickies,
    };
  } catch {
    return def;
  }
}

function playTacticalChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    [520, 780].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const t = ctx.currentTime + idx * 0.2;
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  } catch {
    // WebAudio blocked or unsupported
  }
}

export default function App() {
  const [state, setState] = useState<PegboardState>(loadInitialState);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [calViewDate, setCalViewDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Stage responsive scaling
  const [layout, setLayout] = useState({
    narrow: false,
    scale: 1,
    sw: 1280,
    sh: 800,
    cl: 0,
    ct: 32,
  });

  // Z-index tracking for bringing clicked widget forward
  const zCounterRef = useRef(20);
  const [zMap, setZMap] = useState<Record<string, number>>({});
  const bringToFront = useCallback((id: string) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setZMap((prev) => ({ ...prev, [id]: nextZ }));
  }, []);

  // Timer state
  const [timerMode, setTimerMode] = useState<'focus' | 'break'>('focus');
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(() => state.set.focusMinutes * 60);
  const timerEndRef = useRef<number>(0);

  // Toast helper
  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2800);
  }, []);

  // Persist state to localStorage
  const storageWarnedRef = useRef(false);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      if (!storageWarnedRef.current) {
        storageWarnedRef.current = true;
        showToast('Penyimpanan browser penuh. Perubahan hanya berlaku sementara.');
      }
    }
  }, [state, showToast]);

  // Apply CSS custom properties & body locked class
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--pb-bg', state.set.bg);
    root.setProperty('--pb-dot', state.set.dot);
    root.setProperty('--pb-surface', state.set.surface);
    root.setProperty('--pb-ink', state.set.ink);
    root.setProperty('--pb-accent', state.set.accent);
    root.setProperty('--pb-timer', state.set.timerBg);
    root.setProperty('--pb-stat', state.set.statBg);
    document.body.classList.toggle('locked', state.set.locked);
  }, [state.set]);

  // Fit stage on resize
  useEffect(() => {
    const updateFit = () => {
      const narrow = window.matchMedia('(max-width: 760px)').matches;
      if (narrow) {
        setLayout({ narrow: true, scale: 1, sw: window.innerWidth, sh: window.innerHeight, cl: 0, ct: 32 });
        return;
      }
      const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
      const sw = window.innerWidth / scale;
      const sh = window.innerHeight / scale;
      const cl = Math.max(0, (sw - 1280) / 2);
      const ct = 32 + Math.max(0, (sh - 800) / 2);
      setLayout({ narrow: false, scale, sw, sh, cl, ct });
    };

    updateFit();
    window.addEventListener('resize', updateFit);
    return () => window.removeEventListener('resize', updateFit);
  }, []);

  // Clock tick & daily stats rollover
  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = new Date();
      setNow(current);
      const todayKey = getTodayKey(current);
      setState((prev) => {
        if (prev.stats.day === todayKey) return prev;
        return { ...prev, stats: { day: todayKey, sessions: 0, minutes: 0 } };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Timer countdown loop
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.round((timerEndRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(id);
        setTimerRunning(false);
        playTacticalChime();

        if (timerMode === 'focus') {
          const todayKey = getTodayKey();
          setState((prev) => {
            const sameDay = prev.stats.day === todayKey;
            return {
              ...prev,
              stats: {
                day: todayKey,
                sessions: (sameDay ? prev.stats.sessions : 0) + 1,
                minutes: (sameDay ? prev.stats.minutes : 0) + prev.set.focusMinutes,
              },
            };
          });
          setTimerMode('break');
          setSecondsLeft(state.set.breakMinutes * 60);
          showToast('Sesi fokus tuntas. Ambil waktu rehat.');
        } else {
          setTimerMode('focus');
          setSecondsLeft(state.set.focusMinutes * 60);
          showToast('Waktu rehat selesai. Siap fokus lagi.');
        }
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [timerRunning, timerMode, state.set.breakMinutes, showToast]);

  const toggleTimer = useCallback(() => {
    if (timerRunning) {
      const remaining = Math.max(0, Math.round((timerEndRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      setTimerRunning(false);
    } else {
      timerEndRef.current = Date.now() + secondsLeft * 1000;
      setTimerRunning(true);
    }
  }, [timerRunning, secondsLeft]);

  const selectTimerMode = useCallback(
    (mode: 'focus' | 'break') => {
      setTimerRunning(false);
      setTimerMode(mode);
      setSecondsLeft((mode === 'focus' ? state.set.focusMinutes : state.set.breakMinutes) * 60);
    },
    [state.set.focusMinutes, state.set.breakMinutes]
  );

  const resetCurrentTimer = useCallback(() => {
    setTimerRunning(false);
    setSecondsLeft((timerMode === 'focus' ? state.set.focusMinutes : state.set.breakMinutes) * 60);
  }, [timerMode, state.set.focusMinutes, state.set.breakMinutes]);

  const skipTimerMode = useCallback(() => {
    const next = timerMode === 'focus' ? 'break' : 'focus';
    selectTimerMode(next);
  }, [timerMode, selectTimerMode]);

  const getText = useCallback(
    (key: string) => (state.text[key] !== undefined ? state.text[key] : DEFAULT_TEXT[key] ?? ''),
    [state.text]
  );

  const setText = useCallback((key: string, val: string) => {
    setState((prev) => ({
      ...prev,
      text: { ...prev.text, [key]: val },
    }));
  }, []);

  const updatePos = useCallback((id: string, pos: WidgetPosition) => {
    setState((prev) => ({
      ...prev,
      pos: { ...prev.pos, [id]: pos },
    }));
  }, []);

  const updateSetting = useCallback(
    <K extends keyof PegboardSettings>(key: K, value: PegboardSettings[K]) => {
      setState((prev) => ({
        ...prev,
        set: { ...prev.set, [key]: value },
      }));
    },
    []
  );

  const applyPreset = useCallback(
    (preset: ThemePreset) => {
      setState((prev) => ({
        ...prev,
        set: { ...prev.set, ...preset.settings },
      }));
      showToast(`Tema ${preset.name} diterapkan`);
    },
    [showToast]
  );

  const addSticky = useCallback(() => {
    if (state.set.locked) {
      showToast('Buka kunci tampilan untuk menambah catatan.');
      return;
    }
    setState((prev) => {
      const idx = prev.stickies.length;
      const swatch = STICKY_PALETTE[idx % STICKY_PALETTE.length];
      const rot = Math.round((Math.random() * 6 - 3) * 10) / 10;
      return {
        ...prev,
        stickies: [
          ...prev.stickies,
          {
            id: `st-${Date.now()}`,
            text: 'tulis catatan...',
            color: swatch.color,
            ink: swatch.ink,
            rot,
            x: 362 + (idx % 4) * 24,
            y: 492 + (idx % 3) * 14,
          },
        ],
      };
    });
  }, [state.set.locked, showToast]);

  const toggleFullscreen = useCallback(() => {
    const doc = document;
    const el = doc.documentElement;
    if (doc.fullscreenElement) {
      doc.exitFullscreen?.().catch(() => {});
      return;
    }
    if (!el.requestFullscreen) {
      showToast('Gunakan pintasan browser untuk layar penuh.');
      return;
    }
    el.requestFullscreen().catch(() => {
      showToast('Browser membatasi mode layar penuh.');
    });
  }, [showToast]);

  const clearCompletedTodos = useCallback(() => {
    const completed = state.todos.filter((t) => t.done).length;
    if (completed === 0) {
      showToast('Tidak ada target selesai untuk dibersihkan.');
      return;
    }
    setState((prev) => ({
      ...prev,
      todos: prev.todos.filter((t) => !t.done),
    }));
    showToast(`${completed} target selesai dibersihkan.`);
  }, [state.todos, showToast]);

  const autoDateText = `${DAYS_ID[now.getDay()]}, ${now.getDate()} ${MONTHS_ID[now.getMonth()]}`;
  const autoClockText = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  const topBarClock = `${DAYS_ID[now.getDay()].slice(0, 3)} ${now.getDate()} ${MONTHS_ID[
    now.getMonth()
  ].slice(0, 3)}  ${pad2(now.getHours())}.${pad2(now.getMinutes())}`;

  const displayedDate = state.text.dateText !== undefined ? state.text.dateText : autoDateText;
  const displayedClock = state.text.clockText !== undefined ? state.text.clockText : autoClockText;

  const completedTasksCount = useMemo(
    () => state.todos.filter((t) => t.done).length,
    [state.todos]
  );

  const sidebarItems = useMemo(
    () => [
      {
        key: 'ic0',
        bg: '#ea580c',
        fg: '#ffffff',
        Icon: Folder,
        onClick: () => {
          bringToFront('todo');
          showToast(`${state.todos.filter((t) => !t.done).length} target masih berjalan.`);
        },
      },
      {
        key: 'ic1',
        bg: '#d97706',
        fg: '#111418',
        Icon: FileText,
        onClick: addSticky,
      },
      {
        key: 'ic2',
        bg: '#334155',
        fg: '#f8fafc',
        Icon: Wrench,
        onClick: () => setSettingsOpen((o) => !o),
      },
      {
        key: 'ic3',
        bg: '#4d7c0f',
        fg: '#f7fee7',
        Icon: ImageIcon,
        onClick: () => {
          bringToFront('pol');
          showToast('Klik salah satu bingkai foto untuk mengunggah gambar.');
        },
      },
      {
        key: 'ic4',
        bg: '#b91c1c',
        fg: '#fef2f2',
        Icon: Headphones,
        onClick: () => {
          bringToFront('fm');
          toggleTimer();
        },
      },
      {
        key: 'ic5',
        bg: '#475569',
        fg: '#f8fafc',
        Icon: Archive,
        onClick: () =>
          showToast(
            `Ringkasan hari ini: ${state.stats.sessions} sesi fokus (${state.stats.minutes} menit).`
          ),
      },
      {
        key: 'ic6',
        bg: '#27272a',
        fg: '#e4e4e7',
        Icon: Trash2,
        onClick: clearCompletedTodos,
      },
    ],
    [
      addSticky,
      bringToFront,
      clearCompletedTodos,
      showToast,
      state.stats.minutes,
      state.stats.sessions,
      state.todos,
      toggleTimer,
    ]
  );

  const getPos = (id: string) => state.pos[id] ?? DEFAULT_POSITIONS[id] ?? { x: 40, y: 40 };

  return (
    <div className="relative w-full h-full min-h-screen select-none">
      {/* Desktop Scaled Stage / Mobile Flow */}
      <div
        style={
          layout.narrow
            ? { paddingTop: 36 }
            : {
                position: 'absolute',
                left: 0,
                top: 0,
                width: layout.sw,
                height: layout.sh,
                transform: `scale(${layout.scale})`,
                transformOrigin: '0 0',
                overflow: 'hidden',
              }
        }
      >
        {/* Top Industrial Menu Bar */}
        <header
          style={{ backgroundColor: 'rgba(18, 21, 26, 0.94)', borderColor: '#2d343e' }}
          className={`${
            layout.narrow ? 'fixed top-0 left-0 right-0' : 'absolute top-0 left-0 right-0'
          } h-8 z-[500] border-b flex items-center justify-between gap-4 px-4 text-xs`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              style={{ backgroundColor: state.set.accent }}
              className="w-3.5 h-3.5 rounded-sm border border-black/60 shrink-0"
            />
            <EditableText
              value={getText('menuBrand')}
              onChange={(v) => setText('menuBrand', v)}
              locked={state.set.locked}
              className="font-display text-base font-bold uppercase tracking-wider whitespace-nowrap shrink-0"
            />
            <nav className="hidden sm:flex items-center gap-1 ml-2">
              <button
                type="button"
                onClick={() => setSettingsOpen((o) => !o)}
                className="px-2.5 py-1 rounded text-xs font-semibold opacity-80 hover:opacity-100 hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Tampilan
              </button>
              <button
                type="button"
                onClick={addSticky}
                className="px-2.5 py-1 rounded text-xs font-semibold opacity-80 hover:opacity-100 hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Catatan baru
              </button>
              <button
                type="button"
                onClick={() => {
                  setState((prev) => ({ ...prev, pos: { ...DEFAULT_POSITIONS } }));
                  showToast('Posisi kartu dirapikan ke susunan awal.');
                }}
                className="px-2.5 py-1 rounded text-xs font-semibold opacity-80 hover:opacity-100 hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Rapikan tata letak
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => updateSetting('locked', !state.set.locked)}
              aria-label={state.set.locked ? 'Buka kunci tampilan' : 'Kunci tampilan'}
              title={state.set.locked ? 'Buka kunci tampilan' : 'Kunci tampilan'}
              className="w-6 h-6 rounded flex items-center justify-center opacity-80 hover:opacity-100 hover:bg-white/10 transition"
            >
              {state.set.locked ? (
                <Lock className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Unlock className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Layar penuh"
              title="Layar penuh"
              className="w-6 h-6 rounded flex items-center justify-center opacity-80 hover:opacity-100 hover:bg-white/10 transition"
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen((o) => !o)}
              aria-label="Pengaturan"
              title="Pengaturan"
              className="w-6 h-6 rounded flex items-center justify-center opacity-80 hover:opacity-100 hover:bg-white/10 transition"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
            <div className="font-mono-tab text-[11px] font-semibold opacity-85 pl-1 whitespace-nowrap">
              {topBarClock}
            </div>
          </div>
        </header>

        {/* Main Pegboard Canvas */}
        <main
          style={
            layout.narrow
              ? undefined
              : {
                  position: 'absolute',
                  left: layout.cl,
                  top: layout.ct,
                  width: 1280,
                  height: 768,
                }
          }
          className={
            layout.narrow
              ? 'flex flex-col items-stretch gap-5 p-4 pb-28'
              : 'relative'
          }
        >
          {/* 1. Left Sidebar Shortcuts */}
          <DraggableItem
            id="side"
            position={getPos('side')}
            scale={layout.scale}
            stageWidth={layout.sw}
            stageHeight={layout.sh}
            canvasLeft={layout.cl}
            canvasTop={layout.ct}
            locked={state.set.locked}
            isNarrow={layout.narrow}
            zIndex={zMap.side ?? 10}
            onFocus={() => bringToFront('side')}
            onPositionChange={(p) => updatePos('side', p)}
            className={layout.narrow ? 'flex flex-row flex-wrap gap-3' : 'w-[66px] flex flex-col gap-3'}
          >
            {sidebarItems.map(({ key, bg, fg, Icon, onClick }) => (
              <div
                key={key}
                className="flex flex-col items-center gap-1 text-[11px] font-bold text-center leading-tight"
              >
                <button
                  type="button"
                  onClick={onClick}
                  style={{ backgroundColor: bg, color: fg }}
                  className="w-10 h-10 rounded-lg border-2 border-[#0c0e11] shadow-[2px_3px_0_rgba(0,0,0,0.7)] flex items-center justify-center hover:-translate-y-0.5 active:translate-y-0 transition-transform"
                  aria-label={getText(key)}
                >
                  <Icon className="w-5 h-5" />
                </button>
                <EditableText
                  value={getText(key)}
                  onChange={(v) => setText(key, v)}
                  locked={state.set.locked}
                  className="px-1 max-w-[66px] break-words opacity-90"
                />
              </div>
            ))}
          </DraggableItem>

          {/* 2. Date Plate */}
          <DraggableItem
            id="date"
            position={getPos('date')}
            scale={layout.scale}
            stageWidth={layout.sw}
            stageHeight={layout.sh}
            canvasLeft={layout.cl}
            canvasTop={layout.ct}
            locked={state.set.locked}
            isNarrow={layout.narrow}
            zIndex={zMap.date ?? 10}
            onFocus={() => bringToFront('date')}
            onPositionChange={(p) => updatePos('date', p)}
          >
            <div className="steel-card px-4 py-1.5 inline-flex items-center">
              <EditableText
                value={displayedDate}
                onChange={(v) => setText('dateText', v)}
                locked={state.set.locked}
                className="font-display text-base font-bold uppercase tracking-wider"
              />
            </div>
          </DraggableItem>

          {/* 3. Digital Watch Plate */}
          <DraggableItem
            id="clock"
            position={getPos('clock')}
            scale={layout.scale}
            stageWidth={layout.sw}
            stageHeight={layout.sh}
            canvasLeft={layout.cl}
            canvasTop={layout.ct}
            locked={state.set.locked}
            isNarrow={layout.narrow}
            zIndex={zMap.clock ?? 10}
            onFocus={() => bringToFront('clock')}
            onPositionChange={(p) => updatePos('clock', p)}
          >
            <div
              style={{ borderColor: state.set.accent }}
              className="px-4 py-1.5 rounded-lg bg-[#0d1115] border-2 shadow-[0_6px_14px_rgba(0,0,0,0.6)] inline-flex items-center"
            >
              <EditableText
                value={displayedClock}
                onChange={(v) => setText('clockText', v)}
                locked={state.set.locked}
                className="font-mono-tab text-base font-bold tracking-widest text-[#f8fafc]"
              />
            </div>
          </DraggableItem>

          {/* 4. Tool & Gear Shelf */}
          <DraggableItem
            id="shelf"
            position={getPos('shelf')}
            scale={layout.scale}
            stageWidth={layout.sw}
            stageHeight={layout.sh}
            canvasLeft={layout.cl}
            canvasTop={layout.ct}
            locked={state.set.locked}
            isNarrow={layout.narrow}
            zIndex={zMap.shelf ?? 8}
            onFocus={() => bringToFront('shelf')}
            onPositionChange={(p) => updatePos('shelf', p)}
            className={layout.narrow ? 'w-full max-w-[470px]' : 'w-[470px]'}
          >
            <ToolShelfSvg accent={state.set.accent} />
          </DraggableItem>

          {/* 5. Todo Board (Target Harian) */}
          <DraggableItem
            id="todo"
            position={getPos('todo')}
            scale={layout.scale}
            stageWidth={layout.sw}
            stageHeight={layout.sh}
            canvasLeft={layout.cl}
            canvasTop={layout.ct}
            locked={state.set.locked}
            isNarrow={layout.narrow}
            zIndex={zMap.todo ?? 11}
            gripOffsetTop={-22}
            onFocus={() => bringToFront('todo')}
            onPositionChange={(p) => updatePos('todo', p)}
          >
            <TodoBoardWidget
              title={getText('todoTitle')}
              onTitleChange={(v) => setText('todoTitle', v)}
              todos={state.todos}
              onToggle={(id) =>
                setState((prev) => ({
                  ...prev,
                  todos: prev.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
                }))
              }
              onUpdateText={(id, text) =>
                setState((prev) => ({
                  ...prev,
                  todos: prev.todos.map((t) => (t.id === id ? { ...t, text } : t)),
                }))
              }
              onDelete={(id) =>
                setState((prev) => ({
                  ...prev,
                  todos: prev.todos.filter((t) => t.id !== id),
                }))
              }
              onAdd={(text) =>
                setState((prev) => ({
                  ...prev,
                  todos: [...prev.todos, { id: `t-${Date.now()}`, text, done: false }],
                }))
              }
              locked={state.set.locked}
              accent={state.set.accent}
            />
          </DraggableItem>

          {/* 6. Photo Rail (Papan Foto) */}
          <DraggableItem
            id="pol"
            position={getPos('pol')}
            scale={layout.scale}
            stageWidth={layout.sw}
            stageHeight={layout.sh}
            canvasLeft={layout.cl}
            canvasTop={layout.ct}
            locked={state.set.locked}
            isNarrow={layout.narrow}
            zIndex={zMap.pol ?? 10}
            onFocus={() => bringToFront('pol')}
            onPositionChange={(p) => updatePos('pol', p)}
          >
            <PhotoRailWidget
              photos={state.photos}
              captions={[getText('cap0'), getText('cap1'), getText('cap2')]}
              onPhotoUpload={(idx, dataUrl) =>
                setState((prev) => {
                  const next = [...prev.photos];
                  next[idx] = dataUrl;
                  return { ...prev, photos: next };
                })
              }
              onCaptionChange={(idx, next) => setText(`cap${idx}`, next)}
              locked={state.set.locked}
              accent={state.set.accent}
              onNotify={showToast}
            />
          </DraggableItem>

          {/* 7. Add Sticky Button */}
          {!state.set.locked && (
            <div
              style={
                layout.narrow
                  ? undefined
                  : {
                      position: 'absolute',
                      left: getPos('addst').x,
                      top: getPos('addst').y,
                      zIndex: 9,
                    }
              }
            >
              <button
                type="button"
                onClick={addSticky}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#232931] border-2 border-[#343b46] hover:border-[var(--pb-accent)] text-xs font-bold shadow-[3px_4px_0_rgba(0,0,0,0.6)] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Catatan tempel
              </button>
            </div>
          )}

          {/* 8. Calendar & Agenda */}
          <DraggableItem
            id="cal"
            position={getPos('cal')}
            scale={layout.scale}
            stageWidth={layout.sw}
            stageHeight={layout.sh}
            canvasLeft={layout.cl}
            canvasTop={layout.ct}
            locked={state.set.locked}
            isNarrow={layout.narrow}
            zIndex={zMap.cal ?? 11}
            gripOffsetTop={-20}
            onFocus={() => bringToFront('cal')}
            onPositionChange={(p) => updatePos('cal', p)}
          >
            <CalendarWidget
              viewDate={calViewDate}
              onPrevMonth={() =>
                setCalViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
              }
              onNextMonth={() =>
                setCalViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
              }
              agendaLabel={getText('agLabel')}
              onAgendaLabelChange={(v) => setText('agLabel', v)}
              agenda={state.agenda}
              onUpdateAgenda={(id, patch) =>
                setState((prev) => ({
                  ...prev,
                  agenda: prev.agenda.map((a) => (a.id === id ? { ...a, ...patch } : a)),
                }))
              }
              onDeleteAgenda={(id) =>
                setState((prev) => ({
                  ...prev,
                  agenda: prev.agenda.filter((a) => a.id !== id),
                }))
              }
              onAddAgenda={() =>
                setState((prev) => ({
                  ...prev,
                  agenda: [
                    ...prev.agenda,
                    { id: `ag-${Date.now()}`, time: 'HARI INI', title: 'agenda baru' },
                  ],
                }))
              }
              locked={state.set.locked}
              accent={state.set.accent}
            />
          </DraggableItem>

          {/* 9. Focus Timer Hardware Unit */}
          <DraggableItem
            id="fm"
            position={getPos('fm')}
            scale={layout.scale}
            stageWidth={layout.sw}
            stageHeight={layout.sh}
            canvasLeft={layout.cl}
            canvasTop={layout.ct}
            locked={state.set.locked}
            isNarrow={layout.narrow}
            zIndex={zMap.fm ?? 12}
            gripOffsetTop={-20}
            onFocus={() => bringToFront('fm')}
            onPositionChange={(p) => updatePos('fm', p)}
          >
            <FocusTimerWidget
              title={getText('fmTitle')}
              onTitleChange={(v) => setText('fmTitle', v)}
              mode={timerMode}
              secondsLeft={secondsLeft}
              running={timerRunning}
              focusMinutes={state.set.focusMinutes}
              breakMinutes={state.set.breakMinutes}
              sessionsToday={state.stats.sessions}
              onToggleRun={toggleTimer}
              onSelectMode={selectTimerMode}
              onResetCurrent={resetCurrentTimer}
              onSkip={skipTimerMode}
              onFocusMinutesChange={(mins) => {
                updateSetting('focusMinutes', mins);
                if (!timerRunning && timerMode === 'focus') {
                  setSecondsLeft(mins * 60);
                }
              }}
              onBreakMinutesChange={(mins) => {
                updateSetting('breakMinutes', mins);
                if (!timerRunning && timerMode === 'break') {
                  setSecondsLeft(mins * 60);
                }
              }}
              locked={state.set.locked}
              timerBg={state.set.timerBg}
              accent={state.set.accent}
            />
          </DraggableItem>

          {/* 10. Loft Mountain Window */}
          <DraggableItem
            id="win"
            position={getPos('win')}
            scale={layout.scale}
            stageWidth={layout.sw}
            stageHeight={layout.sh}
            canvasLeft={layout.cl}
            canvasTop={layout.ct}
            locked={state.set.locked}
            isNarrow={layout.narrow}
            zIndex={zMap.win ?? 9}
            onFocus={() => bringToFront('win')}
            onPositionChange={(p) => updatePos('win', p)}
            className="w-[210px]"
          >
            <LoftWindowSvg accent={state.set.accent} />
          </DraggableItem>

          {/* 11. Motto Crest Card */}
          <DraggableItem
            id="motto"
            position={getPos('motto')}
            scale={layout.scale}
            stageWidth={layout.sw}
            stageHeight={layout.sh}
            canvasLeft={layout.cl}
            canvasTop={layout.ct}
            locked={state.set.locked}
            isNarrow={layout.narrow}
            zIndex={zMap.motto ?? 10}
            gripOffsetTop={-20}
            onFocus={() => bringToFront('motto')}
            onPositionChange={(p) => updatePos('motto', p)}
          >
            <div
              style={{ transform: layout.narrow ? undefined : 'rotate(-1deg)' }}
              className="steel-card w-[176px] p-3.5 text-center"
            >
              <CompassCrestSvg accent={state.set.accent} />
              <EditableText
                as="h3"
                value={getText('mottoTitle')}
                onChange={(v) => setText('mottoTitle', v)}
                locked={state.set.locked}
                className="font-display text-xl font-bold uppercase tracking-wide leading-tight"
                style={{ color: state.set.accent }}
              />
              <EditableText
                as="p"
                value={getText('mottoText')}
                onChange={(v) => setText('mottoText', v)}
                locked={state.set.locked}
                singleLine={false}
                className="text-xs font-medium opacity-80 mt-1"
              />
            </div>
          </DraggableItem>

          {/* 12. Progress Stats Card */}
          <DraggableItem
            id="prog"
            position={getPos('prog')}
            scale={layout.scale}
            stageWidth={layout.sw}
            stageHeight={layout.sh}
            canvasLeft={layout.cl}
            canvasTop={layout.ct}
            locked={state.set.locked}
            isNarrow={layout.narrow}
            zIndex={zMap.prog ?? 10}
            gripOffsetTop={-20}
            onFocus={() => bringToFront('prog')}
            onPositionChange={(p) => updatePos('prog', p)}
          >
            <div
              style={{
                backgroundColor: state.set.statBg,
                transform: layout.narrow ? undefined : 'rotate(1deg)',
              }}
              className="w-[186px] rounded-xl border-2 border-[#343b46] p-3.5 shadow-[0_10px_24px_-6px_rgba(0,0,0,0.7)]"
            >
              <EditableText
                as="h3"
                value={getText('pgTitle')}
                onChange={(v) => setText('pgTitle', v)}
                locked={state.set.locked}
                className="font-display text-lg font-bold uppercase tracking-wider mb-2 opacity-90"
                style={{ color: state.set.accent }}
              />
              <div className="flex flex-col gap-1.5 text-xs font-semibold">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono-tab text-base font-bold min-w-[24px]">
                    {state.stats.sessions}
                  </span>
                  <EditableText
                    value={getText('pgA')}
                    onChange={(v) => setText('pgA', v)}
                    locked={state.set.locked}
                    className="opacity-80"
                  />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono-tab text-base font-bold min-w-[24px]">
                    {state.stats.minutes}
                  </span>
                  <EditableText
                    value={getText('pgB')}
                    onChange={(v) => setText('pgB', v)}
                    locked={state.set.locked}
                    className="opacity-80"
                  />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono-tab text-base font-bold min-w-[24px]">
                    {completedTasksCount}
                  </span>
                  <EditableText
                    value={getText('pgC')}
                    onChange={(v) => setText('pgC', v)}
                    locked={state.set.locked}
                    className="opacity-80"
                  />
                </div>
              </div>
            </div>
          </DraggableItem>

          {/* 13. Sticky Notes */}
          {state.stickies.map((note) => (
            <StickyNoteItem
              key={note.id}
              note={note}
              scale={layout.scale}
              stageWidth={layout.sw}
              stageHeight={layout.sh}
              canvasLeft={layout.cl}
              canvasTop={layout.ct}
              locked={state.set.locked}
              isNarrow={layout.narrow}
              zIndex={zMap[note.id] ?? 15}
              onFocus={() => bringToFront(note.id)}
              onPositionChange={(pos) =>
                setState((prev) => ({
                  ...prev,
                  stickies: prev.stickies.map((s) =>
                    s.id === note.id ? { ...s, x: pos.x, y: pos.y } : s
                  ),
                }))
              }
              onTextChange={(text) =>
                setState((prev) => ({
                  ...prev,
                  stickies: prev.stickies.map((s) => (s.id === note.id ? { ...s, text } : s)),
                }))
              }
              onDelete={() =>
                setState((prev) => ({
                  ...prev,
                  stickies: prev.stickies.filter((s) => s.id !== note.id),
                }))
              }
            />
          ))}
        </main>

        {/* Bottom Dock */}
        <nav
          aria-label="Dock kontrol cepat"
          className={`${
            layout.narrow ? 'fixed bottom-3' : 'absolute bottom-3'
          } left-1/2 -translate-x-1/2 z-[500] flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#191d23]/95 border-2 border-[#343b46] shadow-[0_12px_28px_rgba(0,0,0,0.75)]`}
        >
          <button
            type="button"
            onClick={toggleTimer}
            title={timerRunning ? 'Jeda timer fokus' : 'Mulai timer fokus'}
            aria-label={timerRunning ? 'Jeda timer fokus' : 'Mulai timer fokus'}
            style={{ backgroundColor: state.set.accent }}
            className="w-11 h-11 rounded-lg border-2 border-[#0c0e11] text-white flex items-center justify-center hover:-translate-y-1 transition-transform"
          >
            {timerRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={addSticky}
            title="Catatan tempel baru"
            aria-label="Catatan tempel baru"
            className="w-11 h-11 rounded-lg border-2 border-[#0c0e11] bg-[#d97706] text-[#111418] flex items-center justify-center hover:-translate-y-1 transition-transform"
          >
            <StickyIcon className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              const d = new Date();
              d.setDate(1);
              setCalViewDate(d);
              showToast('Kalender kembali ke bulan ini.');
            }}
            title="Kalender bulan ini"
            aria-label="Kalender bulan ini"
            className="w-11 h-11 rounded-lg border-2 border-[#0c0e11] bg-[#4d7c0f] text-white flex items-center justify-center hover:-translate-y-1 transition-transform"
          >
            <CalendarIcon className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            title="Pengaturan tema & warna"
            aria-label="Pengaturan tema & warna"
            className="w-11 h-11 rounded-lg border-2 border-[#0c0e11] bg-[#334155] text-white flex items-center justify-center hover:-translate-y-1 transition-transform"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Layar penuh"
            aria-label="Layar penuh"
            className="w-11 h-11 rounded-lg border-2 border-[#0c0e11] bg-[#27272a] text-white flex items-center justify-center hover:-translate-y-1 transition-transform"
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </nav>
      </div>

      {/* Settings Drawer */}
      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={state.set}
        onUpdateSetting={updateSetting}
        onApplyPreset={applyPreset}
        onToggleLock={() => updateSetting('locked', !state.set.locked)}
        onRestoreAutoClock={() => {
          setState((prev) => {
            const nextText = { ...prev.text };
            delete nextText.clockText;
            delete nextText.dateText;
            return { ...prev, text: nextText };
          });
          showToast('Jam dan tanggal kembali sinkron otomatis.');
        }}
        onResetAll={() => {
          const fresh = createDefaultState();
          setState(fresh);
          setTimerRunning(false);
          setTimerMode('focus');
          setSecondsLeft(fresh.set.focusMinutes * 60);
          showToast('Seluruh tampilan dikembalikan ke setelan awal.');
        }}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed left-1/2 bottom-20 -translate-x-1/2 z-[1000] px-4 py-2 rounded-lg bg-[#0d1115] text-[#f8fafc] border border-[#343b46] text-xs font-semibold shadow-xl max-w-[90vw] text-center pointer-events-none"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
