import { PegboardState, ThemePreset } from '../types/pegboard';

export const STORAGE_KEY = 'layar-pegboard-taktis-v1';

export const DEFAULT_TEXT: Record<string, string> = {
  menuBrand: 'Layar Kerja',
  dateText: 'Senin, 30 November',
  clockText: '08:26',
  todoTitle: 'Target Harian',
  cap0: 'puncak',
  cap1: 'kopi & mesin',
  cap2: 'aspal malam',
  agLabel: 'Jadwal Hari Ini',
  fmTitle: 'Timer Fokus',
  mottoTitle: 'Disiplin Tinggi',
  mottoText: 'fokus, eksekusi, bereskan.',
  pgTitle: 'Catatan Kerja',
  pgA: 'sesi fokus',
  pgB: 'menit kerja',
  pgC: 'target tuntas',
  ic0: 'Proyek',
  ic1: 'Catatan',
  ic2: 'Bengkel',
  ic3: 'Galeri',
  ic4: 'Audio',
  ic5: 'Arsip',
  ic6: 'Sampah',
};

export const DEFAULT_POSITIONS: Record<string, { x: number; y: number }> = {
  side: { x: 10, y: 18 },
  date: { x: 88, y: 18 },
  clock: { x: 286, y: 18 },
  shelf: { x: 88, y: 66 },
  todo: { x: 88, y: 294 },
  pol: { x: 362, y: 294 },
  addst: { x: 446, y: 648 },
  cal: { x: 646, y: 24 },
  fm: { x: 996, y: 24 },
  win: { x: 1036, y: 342 },
  motto: { x: 646, y: 486 },
  prog: { x: 842, y: 492 },
};

export const STICKY_PALETTE = [
  { color: '#d97706', ink: '#111418' }, // Industrial Amber
  { color: '#c2b280', ink: '#18181b' }, // Kraft Tan
  { color: '#475569', ink: '#f8fafc' }, // Gunmetal Slate
  { color: '#4d7c0f', ink: '#f7fee7' }, // Olive Drab
  { color: '#b91c1c', ink: '#fef2f2' }, // Oxide Crimson
];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'baja-gelap',
    name: 'Baja Gelap',
    swatch: ['#15181c', '#1e2329', '#ea580c'],
    settings: {
      bg: '#15181c',
      dot: '#08090b',
      surface: '#1e2329',
      ink: '#edf0f3',
      accent: '#ea580c',
      timerBg: '#1b2026',
      statBg: '#1e293b',
    },
  },
  {
    id: 'zaitun-taktis',
    name: 'Zaitun Taktis',
    swatch: ['#181d16', '#232a20', '#d97706'],
    settings: {
      bg: '#181d16',
      dot: '#0d100b',
      surface: '#232a20',
      ink: '#ece8dc',
      accent: '#d97706',
      timerBg: '#272f23',
      statBg: '#2d3728',
    },
  },
  {
    id: 'garasi-karbon',
    name: 'Garasi Karbon',
    swatch: ['#101216', '#191d24', '#dc2626'],
    settings: {
      bg: '#101216',
      dot: '#050608',
      surface: '#191d24',
      ink: '#e2e8f0',
      accent: '#dc2626',
      timerBg: '#20242d',
      statBg: '#1c2536',
    },
  },
  {
    id: 'kayu-besi',
    name: 'Kayu & Besi',
    swatch: ['#1d1714', '#28211d', '#c2410c'],
    settings: {
      bg: '#1d1714',
      dot: '#0f0b09',
      surface: '#28211d',
      ink: '#f2ece1',
      accent: '#c2410c',
      timerBg: '#2f2722',
      statBg: '#322b26',
    },
  },
];

export function createDefaultState(): PegboardState {
  const now = new Date();
  const pad = (n: number) => (n < 10 ? '0' : '') + n;
  const dayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  return {
    set: {
      bg: '#15181c',
      dot: '#08090b',
      surface: '#1e2329',
      ink: '#edf0f3',
      accent: '#ea580c',
      timerBg: '#1b2026',
      statBg: '#1e293b',
      locked: false,
      focusMinutes: 25,
      breakMinutes: 5,
    },
    pos: { ...DEFAULT_POSITIONS },
    text: {},
    photos: [null, null, null],
    todos: [
      { id: 't1', text: 'Selesaikan rancangan sistem utama', done: false },
      { id: 't2', text: 'Latihan angkat beban 45 menit', done: false },
      { id: 't3', text: 'Rapikan meja & alat kerja', done: true },
    ],
    agenda: [
      { id: 'a1', time: 'SEHARIAN', title: 'Eksekusi proyek prioritas' },
      { id: 'a2', time: '09.00', title: 'Rapat teknis & review kode' },
      { id: 'a3', time: '14.00', title: 'Sesi kerja mendalam 90 menit' },
      { id: 'a4', time: '18.30', title: 'Latihan fisik & evaluasi hari' },
    ],
    stickies: [
      {
        id: 'st1',
        text: 'Jangan tunda tugas berat ke sore hari.',
        color: '#d97706',
        ink: '#111418',
        rot: -2.5,
        x: 362,
        y: 492,
      },
      {
        id: 'st2',
        text: 'Cek tekanan ban motor & servis rutin Sabtu ini.',
        color: '#475569',
        ink: '#f8fafc',
        rot: 2,
        x: 502,
        y: 500,
      },
    ],
    stats: {
      day: dayStr,
      sessions: 0,
      minutes: 0,
    },
  };
}
