// Module: Hebrew text input with an on-screen keyboard
// Purpose: Let a learner write Hebrew on any device, without installing a keyboard layout.

import { useId, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import type { Locale } from '../types';
import { Icon } from './Icon';
import './hebrew-input.css';

// The Israeli standard layout, so practice here transfers to a real keyboard.
const ROWS = ['קראטוןםפ', 'שדגכעיחלךף', 'זסבהנמצתץ'] as const;

const copy = {
  en: { open: 'Hebrew keyboard', close: 'Hide keyboard', group: 'Hebrew keyboard', space: 'Space', erase: 'Delete last letter' },
  es: { open: 'Teclado hebreo', close: 'Ocultar teclado', group: 'Teclado hebreo', space: 'Espacio', erase: 'Borrar la última letra' },
  he: { open: 'מקלדת עברית', close: 'הסתרת המקלדת', group: 'מקלדת עברית', space: 'רווח', erase: 'מחיקת האות האחרונה' },
} satisfies Record<Locale, Record<string, string>>;

interface HebrewInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function HebrewInput({ label, value, onChange, disabled = false }: HebrewInputProps): React.JSX.Element {
  const { locale } = useI18n();
  const strings = copy[locale];
  const inputId = useId();
  const keysId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);

  const edit = (insert: string, erase = false): void => {
    const input = inputRef.current;
    const start = input?.selectionStart ?? value.length;
    const end = input?.selectionEnd ?? value.length;
    const from = erase && start === end ? Math.max(0, start - 1) : start;
    onChange(value.slice(0, from) + insert + value.slice(end));
    const caret = from + insert.length;
    // The caret returns to its place after React writes the new value.
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(caret, caret));
  };

  return (
    <div className="hebrew-input">
      <label className="field" htmlFor={inputId}>
        <span>{label}</span>
      </label>
      <div className="hebrew-input__row">
        <input
          id={inputId}
          ref={inputRef}
          dir="rtl"
          lang="he"
          value={value}
          disabled={disabled}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className="secondary-button hebrew-input__toggle"
          aria-expanded={open}
          aria-controls={keysId}
          onClick={() => setOpen((shown) => !shown)}
        >
          <span aria-hidden="true" lang="he">א</span> {open ? strings.close : strings.open}
        </button>
      </div>
      <div id={keysId} className="hebrew-input__keys" role="group" aria-label={strings.group} dir="ltr" hidden={!open}>
        {ROWS.map((row) => (
          <div key={row} className="hebrew-input__keyrow">
            {[...row].map((letter) => (
              <button key={letter} type="button" lang="he" disabled={disabled} onClick={() => edit(letter)}>{letter}</button>
            ))}
          </div>
        ))}
        <div className="hebrew-input__keyrow">
          <button type="button" className="is-wide" disabled={disabled} onClick={() => edit(' ')}>{strings.space}</button>
          <button type="button" className="is-erase" aria-label={strings.erase} disabled={disabled} onClick={() => edit('', true)}>
            <Icon name="close" size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
