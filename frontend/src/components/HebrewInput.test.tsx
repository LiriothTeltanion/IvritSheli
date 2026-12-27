// Module: Hebrew input tests
// Purpose: Protect typing, caret position, erasing, and the trilingual keyboard toggle.

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nProvider } from '../i18n';
import { HebrewInput } from './HebrewInput';

function Harness(): React.JSX.Element {
  const [value, setValue] = useState('');
  return <I18nProvider><HebrewInput label="Answer" value={value} onChange={setValue} /></I18nProvider>;
}

describe('HebrewInput', () => {
  afterEach(() => window.localStorage.clear());

  it('writes and erases Hebrew from the on-screen keyboard', async () => {
    window.localStorage.setItem('ivrit-sheli-locale', 'en');
    const user = userEvent.setup();
    render(<Harness />);
    const toggle = screen.getByRole('button', { name: /Hebrew keyboard/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'ש' })).not.toBeInTheDocument();

    await user.click(toggle);
    for (const letter of ['ש', 'ל', 'ו', 'ם', 'ם']) await user.click(screen.getByRole('button', { name: letter }));
    await user.click(screen.getByRole('button', { name: 'Delete last letter' }));

    expect(screen.getByLabelText('Answer')).toHaveValue('שלום');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('offers all 27 letter shapes', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { expanded: false }));
    const letters = screen.getAllByRole('button').map((key) => key.textContent).filter((text) => /^[א-ת]$/.test(text ?? ''));
    expect(new Set(letters).size).toBe(27);
  });

  it.each([['es', 'Teclado hebreo'], ['he', 'מקלדת עברית']])('names the keyboard in %s', (locale, name) => {
    window.localStorage.setItem('ivrit-sheli-locale', locale);
    render(<Harness />);
    expect(screen.getByRole('button', { name: new RegExp(name) })).toBeInTheDocument();
  });
});
