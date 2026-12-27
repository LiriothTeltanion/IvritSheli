// Module: reading aids tests
// Purpose: The niqqud and transliteration settings must change what the learner sees.

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HebrewText } from './components/HebrewText';
import { I18nProvider } from './i18n';
import { ReadingAidsProvider, Transliteration, type ReadingAids } from './readingAids';

function show(aids: ReadingAids, children: React.ReactNode): void {
  render(<I18nProvider><ReadingAidsProvider {...aids}>{children}</ReadingAidsProvider></I18nProvider>);
}
const word = (familiar: boolean, onWordClick = vi.fn()): React.JSX.Element => (
  <HebrewText as="p" className="word" text="נָעִים מְאֹד" plain="נעים מאוד" familiar={familiar} onWordClick={onWordClick} />
);

describe('reading aids', () => {
  beforeEach(() => window.localStorage.setItem('ivrit-sheli-locale', 'en'));

  it.each([
    ['always', true, 'נָעִים מְאֹד'],
    ['difficult', false, 'נָעִים מְאֹד'],
    ['difficult', true, 'נעים מאוד'],
    ['hidden', false, 'נעים מאוד'],
  ] as const)('niqqud "%s" with familiar=%s shows the right spelling', (niqqud, familiar, expected) => {
    show({ niqqud, transliteration: 'always' }, word(familiar));
    expect(document.querySelector('.word')).toHaveTextContent(expected);
  });

  it('still opens the original entry when the points are hidden', async () => {
    const open = vi.fn();
    show({ niqqud: 'hidden', transliteration: 'always' }, word(false, open));
    await userEvent.setup().click(screen.getByText('מאוד'));
    expect(open).toHaveBeenCalledWith('מְאֹד');
  });

  it('strips the points of a sentence but keeps the maqaf', () => {
    show({ niqqud: 'hidden', transliteration: 'always' }, <HebrewText text="בֵּית־סֵפֶר" />);
    expect(screen.getByText('בית־ספר')).toBeInTheDocument();
  });

  it('asks for a try before showing the pronunciation of a familiar word', async () => {
    show({ niqqud: 'always', transliteration: 'hints' }, <Transliteration text="toda" familiar />);
    expect(screen.queryByText('toda')).not.toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Show pronunciation' }));
    expect(screen.getByText('toda')).toBeInTheDocument();
  });

  it('shows a new word’s pronunciation with hints, and never when hidden', () => {
    show({ niqqud: 'always', transliteration: 'hints' }, <Transliteration text="toda" />);
    expect(screen.getByText('toda')).toBeInTheDocument();
    show({ niqqud: 'always', transliteration: 'hidden' }, <Transliteration text="shalom" />);
    expect(screen.queryByText('shalom')).not.toBeInTheDocument();
  });
});
