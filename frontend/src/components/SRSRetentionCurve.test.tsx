// Purpose: Test SRSRetentionCurve rendering, stats calculation, and review button triggers.

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ProgressData } from '../types';
import { SRSRetentionCurve } from './SRSRetentionCurve';

const MOCK_PROGRESS: ProgressData = {
  memory: { active: 7, mastered: 2, needs_review: 3 },
  mastery: [{ item_id: 1, mastery_level: 5 }, { item_id: 2, mastery_level: 4 }],
  retention_checkpoints: [{
    checkpoint: '24h',
    window_hours: { minimum: 12, maximum: 36 },
    evidence_source: 'learner_self_report',
    attempts: 5,
    correct: 4,
    accuracy: 0.8,
    status: 'observed',
  }],
  streak_days: 5,
  modalities: [],
  mistakes: [],
  activity: [],
};

describe('SRSRetentionCurve', () => {
  it('renders SRS retention score and memory pillars', () => {
    render(
      <SRSRetentionCurve
        progress={MOCK_PROGRESS}
        locale="es"
      />,
    );

    expect(screen.getByText('La memoria de tus palabras')).toBeInTheDocument();
    expect(screen.getByText('80%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Memoria Activa/ })).toHaveTextContent('7');
    expect(screen.getByRole('button', { name: /Por Repasar/ })).toHaveTextContent('3');
    expect(screen.getByRole('button', { name: /Bóveda a Largo Plazo/ })).toHaveTextContent('2');
  });

  it('calls onStartReview when clicking review button', () => {
    const handleStartReview = vi.fn();
    render(
      <SRSRetentionCurve
        progress={MOCK_PROGRESS}
        locale="es"
        onStartReview={handleStartReview}
      />,
    );

    const reviewBtn = screen.getByRole('button', { name: /Repasar estas palabras \(3\)/ });
    fireEvent.click(reviewBtn);
    expect(handleStartReview).toHaveBeenCalled();
  });

  it('never invents numbers for a learner who has none', () => {
    const { container, rerender } = render(<SRSRetentionCurve progress={{ ...MOCK_PROGRESS, memory: { active: 0, mastered: 0, needs_review: 0 } }} locale="es" />);
    expect(container).toBeEmptyDOMElement();
    rerender(<SRSRetentionCurve progress={{ ...MOCK_PROGRESS, memory: { active: 5, mastered: 0, needs_review: 0 }, retention_checkpoints: [] }} locale="es" />);
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByText('Se mide desde tu segundo día')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Repasar estas palabras/ })).not.toBeInTheDocument();
  });
});
