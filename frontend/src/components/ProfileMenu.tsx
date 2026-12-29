import { useEffect, useId, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { useAvatarUrl } from '../hooks/useAvatarUrl';
import type { LearnerMode } from '../types';
import { AvatarFrame } from './AvatarFrame';
import { ChoiceGroup } from './ChoiceGroup';
import { FinishVisitDialog } from './FinishVisitDialog';
import { Icon } from './Icon';
import { ProfileEmblem, StyledName } from './ProfileEmblem';
import { ProfilePhraseBadge } from './ProfilePhraseBadge';

type FocusStatus = 'available' | 'busy';

interface ProfileMenuProps {
  avatarUrl: string | null | undefined;
  identityName: string;
  identityAvatarPresetId: string | undefined;
  workspaceLabel: string;
  learnerMode: LearnerMode;
  level: string;
  localMode: boolean;
  online: boolean;
  loggingOut: boolean;
  /** The reward frame and phrase the learner wears, when there are any. */
  frameId?: string | undefined;
  phraseId?: string | undefined;
  /** The styles opened by level. */
  emblemId?: string | undefined;
  nameStyleId?: string | undefined;
  medalId?: string | undefined;
  onOpenProfile?: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
  onFinishVisit: () => void;
  onIdentityUpdate: (nextDisplayName: string, nextAvatarPresetId?: string) => void;
  /* 2026-08-26: what the freed space is for. The menu showed her name and her
     mode and nothing she had earned, while fifteen avatar tiles took the room.
     Optional because the dashboard has not always loaded when the menu opens;
     the strip simply does not render until it has. */
  progress?: {
    streakDays: number;
    level: number;
    xpPercent: number;
    masteryPercent: number;
  };
}

function learnerModeLabelKey(mode: LearnerMode): 'guidedMode' | 'explorerMode' | 'experiencedMode' {
  return mode === 'guided'
    ? 'guidedMode'
    : mode === 'explorer'
      ? 'explorerMode'
      : 'experiencedMode';
}

const FOCUS_STATUS_KEY = 'ivrit-sheli:focus-status';

function readFocusStatus(): FocusStatus {
  try {
    return window.localStorage.getItem(FOCUS_STATUS_KEY) === 'busy' ? 'busy' : 'available';
  } catch {
    return 'available';
  }
}

export function ProfileMenu({
  avatarUrl,
  identityName,
  identityAvatarPresetId,
  workspaceLabel,
  learnerMode,
  level,
  localMode,
  online,
  loggingOut,
  frameId,
  phraseId,
  emblemId,
  nameStyleId,
  medalId,
  onOpenProfile,
  onOpenSettings,
  onLogout,
  onFinishVisit,
  onIdentityUpdate,
  progress,
}: ProfileMenuProps): React.JSX.Element {
  const { locale, t } = useI18n();
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const finishConfirmationOpenRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [finishConfirmationOpen, setFinishConfirmationOpen] = useState(false);
  const [focusStatus, setFocusStatus] = useState<FocusStatus>(readFocusStatus);
  const [identityDraftName, setIdentityDraftName] = useState(identityName);
  const [identityDraftPreset, setIdentityDraftPreset] = useState(identityAvatarPresetId);

  useEffect(() => {
    finishConfirmationOpenRef.current = finishConfirmationOpen;
  }, [finishConfirmationOpen]);

  /* Written synchronously as well as through the effect above. An effect runs
     after render, and the focusout handler reads this ref during the focus move
     that opening the confirmation causes — one tick too early. */
  const setFinishConfirmation = (next: boolean): void => {
    finishConfirmationOpenRef.current = next;
    setFinishConfirmationOpen(next);
  };

  useEffect(() => {
    if (!open) return;
    // Focus the dialog itself rather than whatever happens to be its first
    // button. The APG allows either, and "first focusable" is unstable: it
    // silently follows whatever gets added at the top of the panel.
    menuRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape' || finishConfirmationOpenRef.current) return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    const closeOnFocusOut = (event: FocusEvent): void => {
      if (finishConfirmationOpenRef.current) return;
      const next = event.relatedTarget;
      if (!(next instanceof Node)) return;
      if (menuRef.current?.contains(next) || triggerRef.current?.contains(next)) return;
      setOpen(false);
    };
    const closeOnPointer = (event: PointerEvent): void => {
      if (finishConfirmationOpenRef.current) return;
      const target = event.target;
      if (!(target instanceof Node) || menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    const panel = menuRef.current;
    panel?.addEventListener('focusout', closeOnFocusOut);
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOnPointer);
    return () => {
      panel?.removeEventListener('focusout', closeOnFocusOut);
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOnPointer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setIdentityDraftName(identityName);
    setIdentityDraftPreset(identityAvatarPresetId);
  }, [open, identityName, identityAvatarPresetId]);

  const chooseFocusStatus = (status: FocusStatus): void => {
    setFocusStatus(status);
    try {
      window.localStorage.setItem(FOCUS_STATUS_KEY, status);
    } catch {
      // The preference remains active for this visit when device storage is blocked.
    }
  };

  const runAndClose = (action: () => void): void => {
    setOpen(false);
    action();
  };

  const activePresetImageUrl = useAvatarUrl(identityAvatarPresetId);
  const profileButtonLabel = `${t('openProfileMenu')}: ${identityName}${progress ? `. ${t('level')} ${progress.level}` : ''}`;
  const hasIdentityChanges = identityDraftName.trim() !== identityName || identityDraftPreset !== identityAvatarPresetId;
  const canSaveIdentity = hasIdentityChanges && identityDraftName.trim().length > 0;

  return (
    <div className="profile-menu">
      <button
        ref={triggerRef}
        type="button"
        className="profile-button"
        aria-label={profileButtonLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((current) => !current)}
      >
        {/* The preset comes first because the learner picked it. avatarUrl is
            the provider's photo, refreshed from Google on every login, so
            testing it first made the picker below have no visible effect. */}
        <AvatarFrame frameId={frameId} imageUrl={activePresetImageUrl ?? avatarUrl} initial={identityName.slice(0, 1).toUpperCase()} level={progress?.level} medalId={medalId} />
        <i className={online ? '' : 'is-offline'} />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          className="profile-menu__popover"
          role="dialog"
          aria-label={t('profileMenu')}
          tabIndex={-1}
        >
          {/* 2026-08-26, reordered. The menu opened on an editing form -- a
              heading, a labelled text field, fifteen avatar tiles and a Save
              button -- before it ever said whose menu it was. Now it opens on
              her: face, name, workspace, then what she has actually earned.
              Editing her name is one compact row further down, and the avatar
              grid moved to Settings, where a picture she changes once belongs. */}
          <header className="profile-menu__who">
            <span className="profile-menu__who-face" aria-hidden="true">
              <AvatarFrame frameId={frameId} imageUrl={activePresetImageUrl ?? avatarUrl} initial={identityName.slice(0, 1).toUpperCase()} level={progress?.level} medalId={medalId} />
            </span>
            <span className="profile-menu__who-text">
              <strong><StyledName styleId={nameStyleId}>{identityName}</StyledName></strong>
              <small>{workspaceLabel}</small>
              <span>{t(learnerModeLabelKey(learnerMode))} · {t('level')} {level}</span>
              <ProfileEmblem emblemId={emblemId} locale={locale} />
              <ProfilePhraseBadge phraseId={phraseId} locale={locale} />
            </span>
          </header>

          {progress && (
            <div role="group" aria-label={t('progress')}>
              <dl className="profile-menu__progress">
                <div>
                  <dt>{t('streak')}</dt>
                  <dd>{progress.streakDays}</dd>
                </div>
                <div>
                  <dt>{t('level')}</dt>
                  <dd>
                    {progress.level}
                    <span className="profile-menu__progress-bar" aria-hidden="true">
                      <i style={{ width: `${Math.max(0, Math.min(100, progress.xpPercent))}%` }} />
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>{t('mastery')}</dt>
                  <dd>{progress.masteryPercent}%</dd>
                </div>
              </dl>
            </div>
          )}

          {onOpenProfile && (
            <button type="button" className="profile-menu__open-profile" onClick={() => runAndClose(onOpenProfile)}>
              <Icon name="trophy" size={18} /> {t('myProfile')}
            </button>
          )}

          <section className="profile-menu__identity">
            {/* The short label, not the long question. "¿Cómo quieres que te
                llamemos?" plus its explanatory sentence cost four lines above a
                single text field; "Tu nombre" says the same thing in two
                words, which is what leaves room for everything below. */}
            <label className="profile-menu__identity-field">
              <span>{t('preferredNamePlaceholder')}</span>
              <span className="profile-menu__identity-row">
                <input
                  value={identityDraftName}
                  onChange={(event) => setIdentityDraftName(event.target.value)}
                  placeholder={t('preferredNamePlaceholder')}
                  inputMode="text"
                />
                <button
                  type="button"
                  className="profile-menu__identity-save"
                  disabled={!canSaveIdentity}
                  onClick={() => runAndClose(() => onIdentityUpdate(identityDraftName.trim(), identityDraftPreset))}
                >
                  <Icon name="sparkles" size={15} /> <span>{t('save')}</span>
                </button>
              </span>
            </label>
            <button
              type="button"
              className="profile-menu__avatar-link"
              onClick={() => runAndClose(onOpenSettings)}
            >
              <Icon name="settings" size={15} />
              <span>{t('changeAvatar')}</span>
            </button>
          </section>
          <div className={`profile-menu__network ${online ? '' : 'is-offline'}`} role="status">
            <Icon name={online ? 'cloud' : 'offline'} size={17} />
            <span>
              <strong>{online ? t('online') : t('offline')}</strong>
              <small>{online ? t('networkOnlineDetail') : t('networkOfflineDetail')}</small>
            </span>
          </div>
          <div className="profile-menu__focus">
            <span>{t('focusStatus')}</span>
            <ChoiceGroup
              value={focusStatus}
              onChange={chooseFocusStatus}
              label={t('focusStatus')}
              describedBy={`${menuId}-focus-note`}
              options={(['available', 'busy'] as const).map((status) => ({
                value: status,
                label: (<><i aria-hidden="true" />{t(status)}</>),
              }))}
            />
            <small id={`${menuId}-focus-note`}>{t('focusStatusDeviceOnly')}</small>
          </div>
          <button type="button" onClick={() => runAndClose(onOpenSettings)}>
            <Icon name="settings" size={18} /> {t('settings')}
          </button>
          <button
            type="button"
            className="profile-menu__finish"
            onClick={() => setFinishConfirmation(true)}
          >
            <Icon name="power" size={18} />
            <span><strong>{t('finishForToday')}</strong><small>{t('finishForTodayMenuDetail')}</small></span>
          </button>
          {!localMode && (
            <button type="button" disabled={loggingOut} onClick={() => runAndClose(onLogout)}>
              {loggingOut ? <span className="spinner" /> : <Icon name="logout" size={18} />} {t('logout')}
            </button>
          )}
        </div>
      )}
      <FinishVisitDialog
        open={finishConfirmationOpen}
        online={online}
        onCancel={() => setFinishConfirmation(false)}
        onConfirm={() => {
          setFinishConfirmation(false);
          setOpen(false);
          onFinishVisit();
        }}
      />
    </div>
  );
}
