// Module: UI error boundary
// Purpose: Keep a recoverable learner-facing screen when an unexpected React rendering error occurs.
// Author: Kevin "Lirioth" Cusnir
// Date: 2026-07-15 | TZ: Asia/Jerusalem
// Notes: Comments in ENGLISH; emojis sparingly.

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { Icon } from './Icon';

interface ErrorBoundaryState { failed: boolean; message: string; }

function LocalizedErrorFallback({ section }: { section: boolean }): React.JSX.Element {
  const { t } = useI18n();
  const Tag = section ? 'section' : 'main';
  return (
    <Tag className={`fatal-error ${section ? 'fatal-error--section card' : ''}`}>
      <div className="fatal-error__icon"><Icon name="bug" size={38} /></div>
      <h1>{t('unexpectedProblem')}</h1>
      {/*
        The exception text used to be printed here. It is React's own English
        message — "Cannot read properties of undefined" and the like — shown to a
        learner on the one screen where she is already worried. It stays in the
        console for whoever is debugging; `componentDidCatch` logs it below.
      */}
      <p>{t('unexpectedProblemDetail')}</p>
      <button type="button" className="primary-button" onClick={() => window.location.reload()}>{t('reloadSafely')}</button>
    </Tag>
  );
}

export class ErrorBoundary extends Component<{ children: ReactNode; /** Only this part failed: the menu and the rest stay usable. */ section?: boolean }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { failed: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // The local console keeps developer context; the learner sees a clean recovery action.
    console.error('Ivrit Sheli UI error', error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return <LocalizedErrorFallback section={this.props.section ?? false} />;
  }
}
