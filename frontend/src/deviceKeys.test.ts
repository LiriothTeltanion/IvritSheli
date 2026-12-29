import { beforeEach, describe, expect, it } from 'vitest';
import { deviceKeyState, forgetDeviceKey, isPin, openDeviceKey, rememberDeviceKey } from './deviceKeys';

const KEY = '0A1B-2C3D-4E5F-6G7H-8J9K-MNPQ';

beforeEach(() => window.localStorage.clear());

describe('personal keys on a shared device', () => {
  it('accepts only 4 to 6 numbers as a PIN', () => {
    expect(['1234', '123456'].every(isPin)).toBe(true);
    expect(['', '123', '1234567', '12a4', '١٢٣٤', ' 1234'].some(isPin)).toBe(false);
  });

  it('opens a profile without a PIN at once', async () => {
    await rememberDeviceKey('dana', KEY);
    expect(deviceKeyState('dana')).toBe('open');
    expect(await openDeviceKey('dana')).toEqual({ status: 'open', key: KEY });
    expect(await openDeviceKey('noa')).toEqual({ status: 'missing' });
  });

  it('never leaves the key readable when there is a PIN', async () => {
    await rememberDeviceKey('dana', KEY, '4821');
    expect(deviceKeyState('dana')).toBe('pin');
    expect(JSON.stringify(window.localStorage)).not.toContain(KEY);
    expect(window.localStorage.getItem('ivrit-sheli-device-keys')).not.toContain('4821');
    expect(await openDeviceKey('dana', '4821')).toEqual({ status: 'open', key: KEY });
  });

  it('pauses after five wrong PINs, then lets the right one in and starts over', async () => {
    await rememberDeviceKey('dana', KEY, '4821');
    for (const triesLeft of [4, 3, 2, 1]) expect(await openDeviceKey('dana', '0000', 1_000)).toEqual({ status: 'wrong', triesLeft });
    expect(await openDeviceKey('dana', '0000', 1_000)).toEqual({ status: 'wait', seconds: 30 });
    expect(await openDeviceKey('dana', '4821', 20_000)).toEqual({ status: 'wait', seconds: 11 });
    expect((await openDeviceKey('dana', '4821', 32_000)).status).toBe('open');
    expect(await openDeviceKey('dana', '0000', 33_000)).toEqual({ status: 'wrong', triesLeft: 4 });
  }, 30_000);

  it('does not open one profile with a key copied from another', async () => {
    await rememberDeviceKey('dana', KEY, '4821');
    const stored = JSON.parse(window.localStorage.getItem('ivrit-sheli-device-keys')!) as Record<string, unknown>;
    window.localStorage.setItem('ivrit-sheli-device-keys', JSON.stringify({ noa: stored.dana }));
    expect((await openDeviceKey('noa', '4821')).status).toBe('wrong');
  });

  it('forgets one profile and survives damaged storage', async () => {
    await rememberDeviceKey('dana', KEY);
    await rememberDeviceKey('noa', KEY);
    forgetDeviceKey('dana');
    expect([deviceKeyState('dana'), deviceKeyState('noa')]).toEqual(['none', 'open']);
    window.localStorage.setItem('ivrit-sheli-device-keys', '{broken');
    expect(await openDeviceKey('noa')).toEqual({ status: 'missing' });
  });
});
