// Module: resilient screen loading tests
// Purpose: A blink is retried, a missing file reloads once, and nothing ever loops.

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadPart } from './loadPart';

describe('loadPart', () => {
  beforeEach(() => { window.sessionStorage.clear(); });

  it('asks again when the first try fails', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('blink')).mockResolvedValue('screen');
    await expect(loadPart(load, { waitMs: 0 })).resolves.toBe('screen');
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('starts afresh once when the file is gone, then reports the failure', async () => {
    const reload = vi.fn();
    const gone = vi.fn().mockRejectedValue(new Error('404'));
    void loadPart(gone, { waitMs: 0, reload });
    await vi.waitFor(() => expect(reload).toHaveBeenCalledOnce());
    await expect(loadPart(gone, { waitMs: 0, reload })).rejects.toThrow('404');
    expect(reload).toHaveBeenCalledOnce();
  });
});
