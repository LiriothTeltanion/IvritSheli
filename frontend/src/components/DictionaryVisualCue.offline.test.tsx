import { render, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { DictionaryVisual } from '../types';
import { DictionaryVisualCue } from './DictionaryVisualCue';

vi.mock('./SemanticWordIllustration', () => { throw new TypeError('Failed to fetch dynamically imported module'); });

it('keeps the page when a drawing cannot be downloaded', async () => {
  const visual = { kind: 'object', key: 'food.coffee', alt_en: 'Coffee', alt_es: 'Café', alt_he: 'קפה' } as unknown as DictionaryVisual;
  const { container } = render(<><DictionaryVisualCue visual={visual} locale="en" drawn /><p>Still here</p></>);
  await waitFor(() => expect(container.querySelector('[data-scene-pending]')).not.toBeNull());
  await new Promise((resolve) => { setTimeout(resolve, 50); });
  expect(container).toHaveTextContent('Still here');
});
