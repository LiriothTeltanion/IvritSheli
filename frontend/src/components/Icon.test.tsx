// Module: icon tests
// Purpose: Keep arrows pointing the way the page reads, in one place for every screen.
// Author: Kevin "Lirioth" Cusnir
// Date: 2026-12-29 | TZ: Asia/Jerusalem

import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Icon } from './Icon';

describe('Icon', () => {
  it('marks the onward arrow so a right-to-left page can mirror it', () => {
    const { container } = render(<Icon name="chevron" className="extra" />);
    expect(container.querySelector('svg')).toHaveClass('icon-onward', 'extra');
  });

  it('leaves every other icon as drawn', () => {
    const { container } = render(<Icon name="check" />);
    expect(container.querySelector('svg')).not.toHaveClass('icon-onward');
  });
});
