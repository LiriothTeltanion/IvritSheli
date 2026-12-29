// Module: learner profiles without a provider
// Purpose: Make a profile with a name, an avatar and an optional PIN; open it again; and look after its key.
// Author: Kevin "Lirioth" Cusnir
// Notes: The key is shown once. Entering the app waits until the learner says it is saved.

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { api, configureApiSession } from '../api';
import { canUsePin, deviceKeyState, isPin, openDeviceKey, rememberDeviceKey } from '../deviceKeys';
import { useI18n } from '../i18n';
import { keyAccountCopy } from '../keyAccountCopy';
import { AVATAR_PRESETS } from '../profileAvatarPresets';
import { MAX_SAVED_ACCOUNTS, readSavedAccounts } from '../savedAccounts';
import type { AuthState } from '../types';
import { AvatarPicture } from './AvatarPicture';
import { Icon } from './Icon';
import './key-account.css';

const AvatarStudio = lazy(async () => ({ default: (await import('./AvatarStudio')).AvatarStudio }));

export type KeyPanelMode = 'create' | 'login' | 'pin';
export interface KeyPanelAccount { id: string; displayName: string; avatarPresetId?: string }
export interface SessionDetails { displayName?: string; avatarPresetId?: string }

function PinField({ id, label, value, onChange, describedBy, invalid, autoFocus = false }: {
  id: string;
  label: string;
  value: string;
  onChange: (pin: string) => void;
  describedBy?: string | undefined;
  invalid?: boolean;
  autoFocus?: boolean;
}): React.JSX.Element {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (autoFocus) input.current?.focus(); }, [autoFocus]);
  return (
    <div className="key-field">
      <label htmlFor={id}>{label}</label>
      <input
        ref={input}
        id={id}
        className="key-field__pin"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        maxLength={6}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, ''))}
        aria-describedby={describedBy}
        aria-invalid={invalid ? true : undefined}
      />
    </div>
  );
}

function KeyCard({ accessKey, title, hint, warning, action, onDone }: {
  accessKey: string;
  title: string;
  hint?: string;
  warning: string;
  action: string;
  onDone: () => void;
}): React.JSX.Element {
  const { locale } = useI18n();
  const copy = keyAccountCopy(locale);
  const [copied, setCopied] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const keyRef = useRef<HTMLElement>(null);
  useEffect(() => { titleRef.current?.focus(); }, []);

  const copyKey = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(accessKey);
      setCopied(true);
    } catch {
      // Without clipboard access, select the key so the usual shortcut works.
      if (keyRef.current) window.getSelection()?.selectAllChildren(keyRef.current);
    }
  };
  const downloadKey = (): void => {
    const url = URL.createObjectURL(new Blob([copy.fileText(accessKey)], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ivrit-sheli-key.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="key-panel" aria-labelledby="key-panel-title">
      <h2 id="key-panel-title" ref={titleRef} tabIndex={-1}>{title}</h2>
      {hint && <p>{hint}</p>}
      <code ref={keyRef} className="key-panel__key" dir="ltr">{accessKey}</code>
      <p className="key-panel__warning"><Icon name="shield" size={17} /> <span>{warning}</span></p>
      <div className="key-panel__row">
        <button type="button" className="auth-button auth-button--secondary" onClick={() => { void copyKey(); }}>
          {copied && <Icon name="check" size={17} />} <span aria-live="polite">{copied ? copy.copied : copy.copy}</span>
        </button>
        <button type="button" className="auth-button auth-button--secondary" onClick={downloadKey}>{copy.download}</button>
      </div>
      <button type="button" className="auth-button auth-button--primary" onClick={onDone}>{action}</button>
    </section>
  );
}

export function KeyAccountDialog({ mode: firstMode, account, onClose, onSession }: {
  mode: KeyPanelMode;
  account?: KeyPanelAccount | undefined;
  onClose: () => void;
  onSession: (session: AuthState, details?: SessionDetails) => void;
}): React.JSX.Element {
  const { errorText, locale } = useI18n();
  const copy = keyAccountCopy(locale);
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState(firstMode);
  const [name, setName] = useState('');
  const [avatarId, setAvatarId] = useState(() => AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)]!.id);
  const [choosingAvatar, setChoosingAvatar] = useState(false);
  const [accessKey, setAccessKey] = useState('');
  const [remember, setRemember] = useState(true);
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<{ session: AuthState; key: string; kept: boolean } | null>(null);
  const firstInput = useRef<HTMLInputElement>(null);
  const full = mode === 'create' && readSavedAccounts().length >= MAX_SAVED_ACCOUNTS;

  useEffect(() => {
    const element = dialog.current;
    if (!element || element.open) return;
    if (typeof element.showModal === 'function') element.showModal();
    else element.setAttribute('open', '');
  }, []);
  useEffect(() => { firstInput.current?.focus(); }, [mode]);

  const details: SessionDetails = { displayName: name.trim(), avatarPresetId: avatarId };
  const finish = (): void => { if (created) onSession(created.session, details); };

  const createProfile = async (): Promise<void> => {
    const { access_key: key, ...session } = await api.registerWithKey(name.trim());
    configureApiSession(session);
    // The account exists from here on. A failed avatar write is repaired by the copy this device keeps.
    // Name, face and language are already known, so the setup that follows starts at its second question.
    await api.updateProfile({ display_name: name.trim(), avatar_preset_id: avatarId, interface_language: locale, onboarding_step: 1 }).catch(() => undefined);
    const kept = session.user ? await rememberDeviceKey(session.user.id, key, pin).catch(() => false) : false;
    setCreated({ session, key, kept });
  };

  const openWithKey = async (key: string, keep: boolean): Promise<void> => {
    const session = await api.loginWithKey(key);
    if (keep && session.user) await rememberDeviceKey(session.user.id, key, pin).catch(() => false);
    onSession(session);
  };

  const openWithPin = async (): Promise<void> => {
    const opened = await openDeviceKey(account?.id ?? '', pin);
    if (opened.status === 'open') {
      onSession(await api.loginWithKey(opened.key));
      return;
    }
    setPin('');
    if (opened.status === 'missing') {
      setMode('login');
      setError(copy.keyGone);
    } else {
      setError(opened.status === 'wait' ? copy.pinWait(opened.seconds) : copy.pinWrong(opened.triesLeft));
    }
    setBusy(false);
  };

  const submit = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    if (busy || full) return;
    if ((pin || mode === 'pin') && !isPin(pin)) {
      setError(copy.pinWrongShape);
      return;
    }
    setBusy(true);
    setError('');
    try {
      if (mode === 'create') await createProfile();
      else if (mode === 'login') await openWithKey(accessKey.trim(), remember);
      else await openWithPin();
    } catch (reason) {
      setError(errorText(reason));
      setBusy(false);
    }
  };

  const title = mode === 'create' ? copy.createTitle : mode === 'login' ? copy.loginTitle : copy.pinTitle(account?.displayName ?? '');
  const hint = mode === 'create' ? copy.createHint : mode === 'login' ? copy.loginHint : '';
  const ready = mode === 'create' ? name.trim() : mode === 'login' ? accessKey.trim() : pin;
  const described = [hint && 'key-panel-hint', error && 'key-panel-error'].filter(Boolean).join(' ') || undefined;

  return (
    <dialog
      ref={dialog}
      className={`key-dialog ${choosingAvatar ? 'key-dialog--wide' : ''}`}
      aria-labelledby="key-panel-title"
      onCancel={(event) => {
        event.preventDefault();
        // The key is on screen for the only time: Escape must not throw it away.
        if (choosingAvatar) setChoosingAvatar(false);
        else if (!created && !busy) onClose();
      }}
    >
      {created ? (
        <KeyCard
          accessKey={created.key}
          title={copy.readyTitle(name.trim())}
          hint={copy.readyHint}
          warning={created.kept ? copy.onceWarning : `${copy.notKept} ${copy.onceWarning}`}
          action={copy.start}
          onDone={finish}
        />
      ) : choosingAvatar ? (
        <section className="key-panel">
          <header>
            <h2 id="key-panel-title">{copy.avatarLabel}</h2>
          </header>
          <Suspense fallback={<span className="spinner" />}>
            <AvatarStudio value={avatarId} initial={name.trim().charAt(0) || '?'} onChange={(next) => { if (next) setAvatarId(next); }} />
          </Suspense>
          <button type="button" className="auth-button auth-button--primary key-panel__stick" onClick={() => setChoosingAvatar(false)}>{copy.avatarDone}</button>
        </section>
      ) : (
        <form className="key-panel" onSubmit={(event) => { void submit(event); }}>
          <header>
            <h2 id="key-panel-title">{title}</h2>
            <button type="button" className="key-panel__close" onClick={onClose} disabled={busy} aria-label={copy.close}><Icon name="close" size={18} /></button>
          </header>
          {hint && <p id="key-panel-hint">{hint}</p>}
          {mode === 'pin' && <AvatarPicture avatarId={account?.avatarPresetId} className="key-panel__face" />}
          {full && <p className="key-panel__error" role="alert">{copy.full(MAX_SAVED_ACCOUNTS)}</p>}

          {mode === 'create' && !full && (
            <>
              <div className="key-field">
                <label htmlFor="key-name">{copy.nameLabel}</label>
                <input ref={firstInput} id="key-name" type="text" dir="auto" maxLength={40} autoComplete="given-name" value={name} onChange={(event) => setName(event.target.value)} aria-describedby={described} />
              </div>
              <div className="key-panel__avatar">
                <AvatarPicture avatarId={avatarId} className="key-panel__face" />
                <div>
                  <strong>{copy.avatarLabel}</strong>
                  <button type="button" className="auth-button auth-button--secondary" onClick={() => setChoosingAvatar(true)}>{copy.avatarChange}</button>
                </div>
              </div>
            </>
          )}
          {mode === 'login' && (
            <div className="key-field">
              <label htmlFor="key-value">{copy.keyLabel}</label>
              <input ref={firstInput} id="key-value" type="text" dir="ltr" maxLength={80} autoComplete="off" autoCapitalize="characters" spellCheck={false} value={accessKey} onChange={(event) => setAccessKey(event.target.value)} aria-describedby={described} aria-invalid={error ? true : undefined} />
            </div>
          )}
          {mode === 'login' && (
            <label className="key-panel__check">
              <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /> <span>{copy.remember}</span>
            </label>
          )}
          {mode === 'pin' && <PinField id="key-pin" label={copy.pinEnter} value={pin} onChange={setPin} describedBy={described} invalid={Boolean(error)} autoFocus />}
          {(mode === 'create' ? !full : mode === 'login' && remember) && canUsePin() && (
            <>
              <PinField id="key-pin" label={copy.pinLabel} value={pin} onChange={setPin} describedBy="key-pin-hint" />
              <small id="key-pin-hint">{copy.pinHint}</small>
            </>
          )}

          {error && <p id="key-panel-error" className="key-panel__error" role="alert">{error}</p>}
          {!full && (
            <button type="submit" className="auth-button auth-button--primary" disabled={busy || !ready}>
              {busy && <span className="spinner" />}
              {busy ? copy.working : mode === 'create' ? copy.create : copy.open}
            </button>
          )}
          {mode === 'pin' && (
            <button type="button" className="key-panel__link" onClick={() => { setMode('login'); setPin(''); setError(''); }}>{copy.pinForgot}</button>
          )}
        </form>
      )}
    </dialog>
  );
}

/** Settings for a learner who signs in with a personal key: a new key, and the PIN of this device. */
export function KeySettings({ accountId }: { accountId: string }): React.JSX.Element {
  const { errorText, locale } = useI18n();
  const copy = keyAccountCopy(locale);
  const [key, setKey] = useState('');
  const [state, setState] = useState(() => deviceKeyState(accountId));
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const run = async (work: () => Promise<void>): Promise<void> => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await work();
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setState(deviceKeyState(accountId));
      setBusy(false);
    }
  };
  const renew = (): Promise<void> => run(async () => {
    const next = (await api.replaceAccessKey()).access_key;
    // The stored copy opens nothing any more. Keep the new one at once; the PIN can be set again right below.
    await rememberDeviceKey(accountId, next);
    setKey(next);
  });
  const savePin = (pin: string): Promise<void> => run(async () => {
    if (pin && !isPin(pin)) {
      setError(copy.pinWrongShape);
      return;
    }
    const opened = await openDeviceKey(accountId, currentPin);
    setCurrentPin('');
    if (opened.status === 'open') {
      await rememberDeviceKey(accountId, opened.key, pin);
      setNewPin('');
      setNotice(pin ? copy.pinSaved : copy.pinRemoved);
    } else if (opened.status === 'missing') setError(copy.pinNeedsKey);
    else setError(opened.status === 'wait' ? copy.pinWait(opened.seconds) : copy.pinWrong(opened.triesLeft));
  });

  if (key) {
    return <KeyCard accessKey={key} title={copy.newKeyTitle} warning={copy.onceWarning} action={copy.done} onDone={() => setKey('')} />;
  }
  return (
    <section className="key-settings" aria-labelledby="key-settings-title">
      <h3 id="key-settings-title">{copy.settingsTitle}</h3>
      {canUsePin() && state !== 'none' && (
        <form onSubmit={(event) => { event.preventDefault(); void savePin(newPin); }}>
          <p>{state === 'pin' ? copy.pinOn : copy.pinOff}</p>
          {state === 'pin' && <PinField id="settings-pin-current" label={copy.pinCurrent} value={currentPin} onChange={setCurrentPin} />}
          <PinField id="settings-pin-new" label={copy.pinNew} value={newPin} onChange={setNewPin} />
          <div className="key-panel__row">
            <button type="submit" className="secondary-button" disabled={busy || !newPin || (state === 'pin' && !currentPin)}>{copy.pinSave}</button>
            {state === 'pin' && <button type="button" className="secondary-button" onClick={() => { void savePin(''); }} disabled={busy || !currentPin}>{copy.pinRemove}</button>}
          </div>
        </form>
      )}
      <p>{copy.settingsHelp}</p>
      <button type="button" className="secondary-button" onClick={() => { void renew(); }} disabled={busy}>
        <Icon name="shield" size={17} /> {busy ? copy.working : copy.makeNewKey}
      </button>
      <p role="status">{notice}</p>
      {error && <p className="key-panel__error" role="alert">{error}</p>}
    </section>
  );
}
