export interface PegboardSettings {
  bg: string;
  dot: string;
  surface: string;
  ink: string;
  accent: string;
  timerBg: string;
  statBg: string;
  locked: boolean;
  focusMinutes: number;
  breakMinutes: number;
}

export interface WidgetPosition {
  x: number;
  y: number;
}

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

export interface AgendaItem {
  id: string;
  time: string;
  title: string;
}

export interface StickyNote {
  id: string;
  text: string;
  color: string;
  ink: string;
  rot: number;
  x: number;
  y: number;
}

export interface DailyStats {
  day: string;
  sessions: number;
  minutes: number;
}

export interface PegboardState {
  set: PegboardSettings;
  pos: Record<string, WidgetPosition>;
  text: Record<string, string>;
  photos: (string | null)[];
  todos: TodoItem[];
  agenda: AgendaItem[];
  stickies: StickyNote[];
  stats: DailyStats;
}

export interface ThemePreset {
  id: string;
  name: string;
  swatch: string[];
  settings: Partial<PegboardSettings>;
}
