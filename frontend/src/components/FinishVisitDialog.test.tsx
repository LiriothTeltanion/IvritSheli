// Module: finish-for-today dialog tests
// Purpose: Keep the dialog outside the glass top bar, which would trap a fixed layer.
// Author: Kevin "Lirioth" Cusnir
// Date: 2026-12-29 | TZ: Asia/Jerusalem

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { I18nProvider } from '../i18n';
import { FinishVisitDialog } from './FinishVisitDialog';

it('opens over the whole page and closes with Escape', async () => {
  const onCancel = vi.fn();
  const { container } = render(
    <I18nProvider><FinishVisitDialog open online onCancel={onCancel} onConfirm={vi.fn()} /></I18nProvider>,
  );
  const dialog = screen.getByRole('alertdialog');
  expect(container).not.toContainElement(dialog);
  expect(dialog.parentElement?.parentElement).toBe(document.body);
  await userEvent.keyboard('{Escape}');
  expect(onCancel).toHaveBeenCalledTimes(1);
});
