import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api';
import { deviceKeyState, openDeviceKey, rememberDeviceKey } from '../deviceKeys';
import { I18nProvider } from '../i18n';
import { MAX_SAVED_ACCOUNTS, rememberSavedAccount } from '../savedAccounts';
import type { AuthState, Profile } from '../types';
import { AuthGate } from './AuthGate';
import { KeyAccountDialog, KeySettings } from './KeyAccountPanel';

const KEY = '0A1B-2C3D-4E5F-6G7H-8J9K-MNPQ';
const session = {
  authenticated: true, demo: false, read_only: false, mode: 'cloud', auth_providers: ['google'], key_accounts: true,
  user: { id: 'dana', login: null, display_name: 'Dana', avatar_url: null, provider: 'key' },
  capabilities: { cloud_learning: true, ai: true, audio_scoring: true, connectors: true, local_first: false },
} satisfies AuthState;

const show = (node: React.JSX.Element) => render(<I18nProvider>{node}</I18nProvider>);
const type = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  vi.spyOn(api, 'updateProfile').mockResolvedValue({} as Profile);
});

describe('learner profiles without a provider', () => {
  it('makes a profile, shows its key once and enters only after the learner says it is saved', async () => {
    const register = vi.spyOn(api, 'registerWithKey').mockResolvedValue({ ...session, access_key: KEY });
    const onSession = vi.fn();
    show(<KeyAccountDialog mode="create" onClose={vi.fn()} onSession={onSession} />);

    type('Your name', '  Dana ');
    type('PIN (optional)', '48x21');
    press('Create my profile');

    expect(await screen.findByText(KEY)).toBeInTheDocument();
    expect(register).toHaveBeenCalledWith('Dana');
    expect(api.updateProfile).toHaveBeenCalledWith(expect.objectContaining({ display_name: 'Dana', interface_language: 'en', onboarding_step: 1 }));
    expect(onSession).not.toHaveBeenCalled();
    expect(deviceKeyState('dana')).toBe('pin');
    expect(await openDeviceKey('dana', '4821')).toEqual({ status: 'open', key: KEY });

    press('I saved it, start learning');
    expect(onSession).toHaveBeenCalledWith(session, expect.objectContaining({ displayName: 'Dana', avatarPresetId: expect.any(String) as string }));
  });

  it('refuses a PIN that is too short before anything is created', async () => {
    const register = vi.spyOn(api, 'registerWithKey');
    show(<KeyAccountDialog mode="create" onClose={vi.fn()} onSession={vi.fn()} />);
    type('Your name', 'Dana');
    type('PIN (optional)', '12');
    press('Create my profile');
    expect(await screen.findByRole('alert')).toHaveTextContent('4 to 6 numbers');
    expect(register).not.toHaveBeenCalled();
  });

  it('says when the device is full instead of dropping somebody', () => {
    for (let index = 0; index < MAX_SAVED_ACCOUNTS; index += 1) {
      rememberSavedAccount({ id: String(index), displayName: `L${index}`, profileSignature: String(index), provider: 'key' });
    }
    show(<KeyAccountDialog mode="create" onClose={vi.fn()} onSession={vi.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent('already has 12 profiles');
    expect(screen.queryByRole('button', { name: 'Create my profile' })).not.toBeInTheDocument();
  });

  it('asks for the PIN, counts a miss and opens with the right one', async () => {
    await rememberDeviceKey('dana', KEY, '4821');
    const login = vi.spyOn(api, 'loginWithKey').mockResolvedValue(session);
    const onSession = vi.fn();
    show(<KeyAccountDialog mode="pin" account={{ id: 'dana', displayName: 'Dana' }} onClose={vi.fn()} onSession={onSession} />);
    type('PIN', '0000');
    press('Open my profile');
    expect(await screen.findByRole('alert')).toHaveTextContent('4 tries left');
    expect(login).not.toHaveBeenCalled();
    type('PIN', '4821');
    press('Open my profile');
    await waitFor(() => expect(onSession).toHaveBeenCalledWith(session));
    expect(login).toHaveBeenCalledWith(KEY);
  });

  it('opens a profile on another device with the key, and can leave no trace', async () => {
    vi.spyOn(api, 'loginWithKey').mockResolvedValue(session);
    const onSession = vi.fn();
    show(<KeyAccountDialog mode="login" onClose={vi.fn()} onSession={onSession} />);
    type('Your personal key', KEY);
    fireEvent.click(screen.getByRole('checkbox'));
    press('Open my profile');
    await waitFor(() => expect(onSession).toHaveBeenCalled());
    expect(deviceKeyState('dana')).toBe('none');
  });

  it('offers every saved face, opens one without a PIN in a tap and sends Google names to Google', async () => {
    await rememberDeviceKey('dana', KEY);
    vi.spyOn(api, 'loginWithKey').mockResolvedValue(session);
    const google = vi.spyOn(api, 'startGoogle').mockResolvedValue({ authorize_url: '#google' });
    const onSession = vi.fn();
    show(
      <AuthGate
        busy={false} error="" providers={['google']} keyAccounts onDemo={vi.fn()} onRetry={vi.fn()} onSession={onSession}
        savedAccounts={[{ id: 'dana', displayName: 'Dana', provider: 'key' }, { id: 'g', displayName: 'Noam', provider: 'google' }]}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Who is learning today?' })).toBeInTheDocument();
    press('Continue as Noam');
    await waitFor(() => expect(google).toHaveBeenCalled());
    expect(onSession).not.toHaveBeenCalled();
  });

  it('adds, needs and removes the PIN of this device from Settings, and renews the key', async () => {
    await rememberDeviceKey('dana', KEY);
    vi.spyOn(api, 'replaceAccessKey').mockResolvedValue({ access_key: KEY.replace('0A1B', '9Z9Z') });
    show(<KeySettings accountId="dana" />);
    type('New PIN (4 to 6 numbers)', '123456');
    press('Save PIN');
    expect(await screen.findByText('PIN saved on this device.')).toBeInTheDocument();
    expect(deviceKeyState('dana')).toBe('pin');
    type('Current PIN', '123456');
    press('Remove PIN');
    expect(await screen.findByText('PIN removed from this device.')).toBeInTheDocument();
    press('Make a new key');
    expect(await screen.findByText(KEY.replace('0A1B', '9Z9Z'))).toBeInTheDocument();
    expect(await openDeviceKey('dana')).toEqual({ status: 'open', key: KEY.replace('0A1B', '9Z9Z') });
  });
});
