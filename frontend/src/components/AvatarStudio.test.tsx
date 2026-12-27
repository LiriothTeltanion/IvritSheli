import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AVATAR_LOOKS, encodeAvatar } from '../avatarMaker';
import { I18nProvider } from '../i18n';
import { AvatarStudio } from './AvatarStudio';

const show = (props: Partial<React.ComponentProps<typeof AvatarStudio>> = {}) => {
  const onChange = vi.fn();
  render(<I18nProvider><AvatarStudio initial="K" onChange={onChange} {...props} /></I18nProvider>);
  return onChange;
};

describe('AvatarStudio', () => {
  it('wears a portrait at once and narrows the gallery by kind', async () => {
    const user = userEvent.setup();
    const onChange = show();
    expect(screen.getAllByRole('button', { name: /^Portrait \d+$/ })).toHaveLength(48);
    await user.click(screen.getByRole('radio', { name: 'Animals' }));
    const animals = screen.getAllByRole('button', { name: /^Portrait \d+$/ });
    expect(animals).toHaveLength(12);
    await user.click(animals[0]!);
    expect(onChange).toHaveBeenCalledWith('art-animals-01');
  });

  it('saves a made face only when asked, and can step back', async () => {
    const user = userEvent.setup();
    const onChange = show();
    await user.click(screen.getByRole('radio', { name: 'Make your own' }));
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    await user.click(screen.getByRole('radio', { name: 'Hair' }));
    await user.click(screen.getByRole('button', { name: 'Hairstyle 6' }));
    expect(screen.getByRole('button', { name: 'Hairstyle 6' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('radio', { name: 'Accessories' }));
    await user.click(screen.getByRole('button', { name: 'Glasses 2' }));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('button', { name: 'Glasses 1' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Use this avatar' }));
    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^me-[0-9a-z]+$/));
  });

  it('lets a locked sticker be tried on, and says when it can be worn', async () => {
    const user = userEvent.setup();
    const onChange = show({ level: 4 });
    await user.click(screen.getByRole('radio', { name: 'Make your own' }));
    await user.click(screen.getByRole('radio', { name: 'Stickers' }));
    expect(screen.getByText(/^3 of 35 yours/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sticker 5 · Level 8' }));
    expect(screen.getByRole('button', { name: 'Opens at level 8' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Sticker 4' }));
    await user.click(screen.getByRole('button', { name: 'Use this avatar' }));
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^me-.{11}30000$/));
  });

  it('holds a trophy only after enough word steps', async () => {
    const user = userEvent.setup();
    const onChange = show({ level: 100, wordSteps: 12 });
    await user.click(screen.getByRole('radio', { name: 'Make your own' }));
    await user.click(screen.getByRole('radio', { name: 'Trophies' }));
    expect(screen.getByText(/^2 of 24 yours/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Golden cup · 20 steps' }));
    expect(screen.getByRole('button', { name: 'Won at 20 word steps' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Star cup' }));
    await user.click(screen.getByRole('button', { name: 'Use this avatar' }));
    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^me-.{14}20$/));
  });

  it('takes the painted place away when a plain background is chosen', async () => {
    const user = userEvent.setup();
    const onChange = show({ level: 100 });
    await user.click(screen.getByRole('radio', { name: 'Make your own' }));
    await user.click(screen.getByRole('radio', { name: 'Background' }));
    await user.click(screen.getByRole('button', { name: 'Painted place 3' }));
    await user.click(screen.getByRole('button', { name: 'Background 5' }));
    await user.click(screen.getByRole('button', { name: 'Use this avatar' }));
    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^me-.{10}400000$/));
  });

  it('starts from a ready character and opens on the maker for a made avatar', async () => {
    const user = userEvent.setup();
    const worn = encodeAvatar(AVATAR_LOOKS[3]!);
    show({ value: worn });
    expect(screen.getByRole('button', { name: 'This is your avatar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Start from character 4' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Start from character 8' }));
    expect(screen.getByRole('button', { name: 'Use this avatar' })).toBeEnabled();
  });
});
