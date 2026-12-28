// Module: SRS Memory Retention Curve Visualizer
// Purpose: Interactive spaced-repetition memory decay chart and vocabulary health dashboard.
// Author: Kevin "Lirioth" Cusnir
// Date: 2026-08-20 | TZ: Asia/Jerusalem

import { useState } from 'react';
import type { Locale, ProgressData } from '../types';
import { Icon } from './Icon';
import './srs-retention-curve.css';

export interface SRSRetentionCurveProps {
  progress: ProgressData;
  locale: Locale;
  onStartReview?: (() => void) | undefined;
}

export function SRSRetentionCurve({
  progress,
  locale,
  onStartReview,
}: SRSRetentionCurveProps): React.JSX.Element | null {
  const [selectedBucket, setSelectedBucket] = useState<'all' | 'fresh' | 'due' | 'mastered'>('all');

  const memory = progress.memory;
  const checkpoints = (progress.retention_checkpoints ?? []).filter((item) => item.attempts > 0);
  const recalls = checkpoints.reduce((sum, item) => sum + item.attempts, 0);
  const remembered = checkpoints.reduce((sum, item) => sum + item.correct, 0);

  const labels = {
    en: {
      title: 'Your word memory',
      subtitle: 'Words come back at growing intervals, so they stay. This is where yours are today:',
      overallRetention: 'Remembered a day or more later',
      notMeasured: 'Measured from your second day',
      fresh: 'Active Memory',
      due: 'Ready for Review',
      mastered: 'Long-Term Vault',
      freshDesc: 'Learned, with a review already planned',
      dueDesc: 'Their review date has come',
      masteredDesc: 'Five good reviews and two skills',
      reviewNow: 'Review these words',
      wordsCount: '{count} words',
    },
    es: {
      title: 'La memoria de tus palabras',
      subtitle: 'Las palabras vuelven cada vez más espaciadas para que se queden. Así están hoy las tuyas:',
      overallRetention: 'Recordado un día o más después',
      notMeasured: 'Se mide desde tu segundo día',
      fresh: 'Memoria Activa',
      due: 'Por Repasar',
      mastered: 'Bóveda a Largo Plazo',
      freshDesc: 'Aprendidas y con su repaso ya previsto',
      dueDesc: 'Ya llegó su fecha de repaso',
      masteredDesc: 'Cinco repasos buenos y dos habilidades',
      reviewNow: 'Repasar estas palabras',
      wordsCount: '{count} palabras',
    },
    he: {
      title: 'הזיכרון של המילים שלך',
      subtitle: 'המילים חוזרות במרווחים הולכים וגדלים כדי שיישארו. זה המצב היום:',
      overallRetention: 'נזכר אחרי יום או יותר',
      notMeasured: 'נמדד מהיום השני',
      fresh: 'זיכרון פעיל',
      due: 'מוכנות לחזרה',
      mastered: 'זיכרון לטווח ארוך',
      freshDesc: 'נלמדו, והחזרה הבאה כבר נקבעה',
      dueDesc: 'הגיע זמן החזרה שלהן',
      masteredDesc: 'חמש חזרות טובות ושתי מיומנויות',
      reviewNow: 'לחזור על המילים האלה',
      wordsCount: '{count} מילים',
    },
  }[locale];

  // Nothing saved yet means there is no memory to describe.
  if (!memory || memory.active + memory.mastered + memory.needs_review === 0) return null;
  const { active: learningItems, mastered: masteredItems, needs_review: dueItems } = memory;

  return (
    <div className="srs-curve-card">
      <header className="srs-curve-header">
        <div>
          <span className="srs-curve-eyebrow">
            <Icon name="chart" size={14} />
            <span>{labels.title}</span>
          </span>
          <p>{labels.subtitle}</p>
        </div>

        <div className="srs-score-badge">
          <strong className="srs-score-val">{recalls ? `${Math.round((remembered / recalls) * 100)}%` : '—'}</strong>
          <span>{recalls ? labels.overallRetention : labels.notMeasured}</span>
        </div>
      </header>

      {/* SVG Interactive Retention Curve */}
      <div className="srs-chart-container">
        <svg className="srs-chart-svg" viewBox="0 0 400 160" preserveAspectRatio="none" aria-label={labels.title}>
          <defs>
            <linearGradient id="srs_fill_grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(34, 211, 238, 0.45)" />
              <stop offset="100%" stopColor="rgba(34, 211, 238, 0.0)" />
            </linearGradient>
            <linearGradient id="srs_line_grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="60%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#eab308" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1="0" y1="40" x2="400" y2="40" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
          <line x1="0" y1="80" x2="400" y2="80" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
          <line x1="0" y1="120" x2="400" y2="120" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />

          {/* Area Fill */}
          <path
            d="M 0 20 C 80 20, 140 70, 200 45 C 260 25, 320 60, 400 35 L 400 160 L 0 160 Z"
            fill="url(#srs_fill_grad)"
          />

          {/* Curve Line */}
          <path
            d="M 0 20 C 80 20, 140 70, 200 45 C 260 25, 320 60, 400 35"
            fill="none"
            stroke="url(#srs_line_grad)"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Points */}
          <circle cx="80" cy="38" r="5" fill="#22d3ee" filter="drop-shadow(0 0 6px #22d3ee)" />
          <circle cx="200" cy="45" r="5" fill="#14b8a6" filter="drop-shadow(0 0 6px #14b8a6)" />
          <circle cx="340" cy="48" r="5" fill="#eab308" filter="drop-shadow(0 0 6px #eab308)" />
        </svg>
      </div>

      {/* Memory Status Pillars */}
      <div className="srs-pillars-grid">
        <button
          type="button"
          className={`srs-pillar is-fresh ${selectedBucket === 'fresh' ? 'is-active' : ''}`}
          onClick={() => setSelectedBucket(selectedBucket === 'fresh' ? 'all' : 'fresh')}
        >
          <div className="srs-pillar-top">
            <span className="srs-pillar-icon">🌱</span>
            <strong>{learningItems}</strong>
          </div>
          <span className="srs-pillar-title">{labels.fresh}</span>
          <small>{labels.freshDesc}</small>
        </button>

        <button
          type="button"
          className={`srs-pillar is-due ${selectedBucket === 'due' ? 'is-active' : ''}`}
          onClick={() => setSelectedBucket(selectedBucket === 'due' ? 'all' : 'due')}
        >
          <div className="srs-pillar-top">
            <span className="srs-pillar-icon">⏰</span>
            <strong>{dueItems}</strong>
          </div>
          <span className="srs-pillar-title">{labels.due}</span>
          <small>{labels.dueDesc}</small>
        </button>

        <button
          type="button"
          className={`srs-pillar is-mastered ${selectedBucket === 'mastered' ? 'is-active' : ''}`}
          onClick={() => setSelectedBucket(selectedBucket === 'mastered' ? 'all' : 'mastered')}
        >
          <div className="srs-pillar-top">
            <span className="srs-pillar-icon">💎</span>
            <strong>{masteredItems}</strong>
          </div>
          <span className="srs-pillar-title">{labels.mastered}</span>
          <small>{labels.masteredDesc}</small>
        </button>
      </div>

      {dueItems > 0 && onStartReview && (
        <div className="srs-action-row">
          <button type="button" className="srs-review-btn" onClick={onStartReview}>
            <Icon name="sparkles" size={16} />
            <span>{labels.reviewNow} ({dueItems})</span>
          </button>
        </div>
      )}
    </div>
  );
}
