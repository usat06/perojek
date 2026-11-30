import React from 'react';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { AgendaItem } from '../types/pegboard';
import { EditableText } from './EditableText';

interface CalendarWidgetProps {
  viewDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  agendaLabel: string;
  onAgendaLabelChange: (next: string) => void;
  agenda: AgendaItem[];
  onUpdateAgenda: (id: string, patch: Partial<AgendaItem>) => void;
  onDeleteAgenda: (id: string) => void;
  onAddAgenda: () => void;
  locked: boolean;
  accent: string;
}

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

const WEEKDAYS_ID = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];

export const CalendarWidget: React.FC<CalendarWidgetProps> = ({
  viewDate,
  onPrevMonth,
  onNextMonth,
  agendaLabel,
  onAgendaLabelChange,
  agenda,
  onUpdateAgenda,
  onDeleteAgenda,
  onAddAgenda,
  locked,
  accent,
}) => {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const now = new Date();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells = Array.from({ length: 42 }, (_, idx) => {
    const num = idx - firstDay + 1;
    if (num < 1) {
      return { day: daysInPrevMonth + num, current: false, today: false };
    }
    if (num > daysInMonth) {
      return { day: num - daysInMonth, current: false, today: false };
    }
    const isToday =
      year === now.getFullYear() &&
      month === now.getMonth() &&
      num === now.getDate();
    return { day: num, current: true, today: isToday };
  });

  return (
    <div className="steel-card w-[332px] p-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="flex items-baseline gap-2">
          <h2
            className="font-display text-2xl font-bold uppercase tracking-wide leading-none"
            style={{ color: accent }}
          >
            {MONTHS_ID[month]}
          </h2>
          <span className="font-mono-tab text-sm font-semibold opacity-65">{year}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="Bulan sebelumnya"
            className="w-7 h-7 rounded bg-black/25 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            aria-label="Bulan berikutnya"
            className="w-7 h-7 rounded bg-black/25 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 text-center mt-2.5 gap-y-0.5">
        {WEEKDAYS_ID.map((wd) => (
          <div
            key={wd}
            className="font-mono-tab text-[10px] font-semibold tracking-wider opacity-50 py-1"
          >
            {wd}
          </div>
        ))}
        {cells.map((cell, i) => (
          <div
            key={i}
            className={`h-7 flex items-center justify-center font-mono-tab text-xs ${
              cell.current ? 'font-semibold' : 'opacity-25'
            }`}
          >
            <span
              style={cell.today ? { backgroundColor: accent, color: '#ffffff' } : undefined}
              className={`w-6 h-6 rounded flex items-center justify-center ${
                cell.today ? 'font-bold shadow-sm' : ''
              }`}
            >
              {cell.day}
            </span>
          </div>
        ))}
      </div>

      {/* Agenda section */}
      <div className="mt-3 pt-2.5 border-t border-white/10">
        <EditableText
          as="div"
          value={agendaLabel}
          onChange={onAgendaLabelChange}
          locked={locked}
          className="text-[11px] font-bold uppercase tracking-widest opacity-60 mb-2 inline-block"
        />

        <div className="flex flex-col gap-1.5">
          {agenda.map((item) => (
            <div key={item.id} className="flex items-center gap-2 text-xs">
              <EditableText
                value={item.time}
                onChange={(next) =>
                  onUpdateAgenda(item.id, { time: next.trim() || 'HARI INI' })
                }
                locked={locked}
                className="font-mono-tab text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40 border border-white/10 tracking-wide shrink-0 whitespace-nowrap"
              />
              <EditableText
                value={item.title}
                onChange={(next) => onUpdateAgenda(item.id, { title: next.trim() })}
                locked={locked}
                className="flex-1 min-w-0 font-medium truncate"
              />
              {!locked && (
                <button
                  type="button"
                  onClick={() => onDeleteAgenda(item.id)}
                  aria-label="Hapus agenda"
                  className="w-5 h-5 rounded flex items-center justify-center opacity-40 hover:opacity-100 hover:bg-white/10 shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>

        {!locked && (
          <button
            type="button"
            onClick={onAddAgenda}
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold opacity-65 hover:opacity-100 px-1.5 py-1 rounded hover:bg-white/10 transition"
          >
            <Plus className="w-3 h-3" />
            Tambah agenda
          </button>
        )}
      </div>
    </div>
  );
};
