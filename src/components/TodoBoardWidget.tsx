import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { TodoItem } from '../types/pegboard';
import { EditableText } from './EditableText';

interface TodoBoardWidgetProps {
  title: string;
  onTitleChange: (next: string) => void;
  todos: TodoItem[];
  onToggle: (id: string) => void;
  onUpdateText: (id: string, text: string) => void;
  onDelete: (id: string) => void;
  onAdd: (text: string) => void;
  locked: boolean;
  accent: string;
}

export const TodoBoardWidget: React.FC<TodoBoardWidgetProps> = ({
  title,
  onTitleChange,
  todos,
  onToggle,
  onUpdateText,
  onDelete,
  onAdd,
  locked,
  accent,
}) => {
  const [draft, setDraft] = useState('');
  const doneCount = todos.filter((t) => t.done).length;

  const submit = () => {
    const val = draft.trim();
    if (!val) return;
    onAdd(val);
    setDraft('');
  };

  return (
    <div className="steel-card w-[258px] min-h-[390px] flex flex-col relative overflow-visible">
      {/* Brushed steel clipboard clamp */}
      <div
        aria-hidden="true"
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 rounded-sm bg-[#4a5462] border-2 border-[#0c0e11] shadow-md flex items-center justify-between px-2 z-10"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#15181c]" />
        <span className="w-5 h-1 rounded-full bg-[#9aa4b2]/60" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#15181c]" />
      </div>

      {/* Header bar */}
      <div
        className="px-4 pt-5 pb-3 border-b-2 border-[#0c0e11] rounded-t-[8px]"
        style={{ backgroundColor: 'rgba(0,0,0,0.22)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <EditableText
            as="h2"
            value={title}
            onChange={onTitleChange}
            locked={locked}
            className="font-display text-2xl font-bold tracking-wide uppercase leading-none"
            style={{ color: accent }}
          />
          <span className="font-mono-tab text-xs font-semibold opacity-70 shrink-0">
            {doneCount}/{todos.length}
          </span>
        </div>
        <p className="text-[11px] font-medium opacity-65 mt-1">
          {doneCount} dari {todos.length} target tuntas
        </p>
      </div>

      {/* Task list */}
      <ul className="flex-1 px-3.5 py-3 flex flex-col gap-2 list-none m-0">
        {todos.length === 0 ? (
          <li className="text-xs opacity-50 py-6 text-center">
            Belum ada target. Tambahkan di bawah.
          </li>
        ) : (
          todos.map((item) => (
            <li
              key={item.id}
              className={`flex items-start gap-2.5 text-[13.5px] font-medium leading-snug ${
                item.done ? 'opacity-50' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => onToggle(item.id)}
                aria-label={`Tandai ${item.text}`}
                className="tactical-checkbox mt-0.5"
              />
              <EditableText
                value={item.text}
                onChange={(next) => {
                  const trimmed = next.trim();
                  if (!trimmed) {
                    onDelete(item.id);
                  } else {
                    onUpdateText(item.id, trimmed);
                  }
                }}
                locked={locked}
                className={`flex-1 min-w-0 px-1 break-words ${
                  item.done ? 'line-through' : ''
                }`}
              />
              {!locked && (
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label="Hapus target"
                  className="w-6 h-6 rounded flex items-center justify-center opacity-45 hover:opacity-100 hover:bg-white/10 transition-opacity shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </li>
          ))
        )}
      </ul>

      {/* Add new task row */}
      {!locked && (
        <div className="px-3.5 pb-3.5 pt-1 flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="tulis target baru..."
            aria-label="Target baru"
            className="flex-1 min-w-0 h-9 px-2.5 rounded-md bg-black/30 border border-[#3a424e] text-xs placeholder:opacity-45 focus:outline-none focus:border-[var(--pb-accent)]"
          />
          <button
            type="button"
            onClick={submit}
            aria-label="Tambah target"
            style={{ backgroundColor: accent }}
            className="w-9 h-9 rounded-md border border-black/40 text-white flex items-center justify-center hover:brightness-110 active:scale-95 transition shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      )}
    </div>
  );
};
