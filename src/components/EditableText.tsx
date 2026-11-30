import React, { useEffect, useRef } from 'react';

interface EditableTextProps {
  value: string;
  onChange: (next: string) => void;
  locked: boolean;
  singleLine?: boolean;
  className?: string;
  style?: React.CSSProperties;
  as?: 'span' | 'h2' | 'h3' | 'p' | 'div' | 'figcaption';
  placeholder?: string;
}

export const EditableText: React.FC<EditableTextProps> = ({
  value,
  onChange,
  locked,
  singleLine = true,
  className = '',
  style,
  as: Tag = 'span',
  placeholder,
}) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (document.activeElement !== el && el.innerText !== value) {
      el.innerText = value;
    }
  }, [value]);

  const handleInput = (e: React.FormEvent<HTMLElement>) => {
    const text = e.currentTarget.innerText.replace(/\n$/, '');
    onChange(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (singleLine && e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    const trimmed = singleLine
      ? e.currentTarget.innerText.replace(/\n/g, ' ').trim()
      : e.currentTarget.innerText.replace(/\n$/, '');
    if (trimmed !== value) {
      onChange(trimmed || (placeholder ?? value));
    }
    if (!trimmed && placeholder) {
      e.currentTarget.innerText = value;
    }
  };

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      contentEditable={!locked}
      suppressContentEditableWarning
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      spellCheck={false}
      style={style}
      className={`editable-field ${locked ? 'cursor-default' : 'cursor-text'} ${className}`}
    >
      {value}
    </Tag>
  );
};
