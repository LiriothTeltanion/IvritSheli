// Module: avatar address
// Purpose: Turn any saved avatar id into the picture to show, drawing it first when the learner made it.

import { useEffect, useState } from 'react';
import { composeAvatar, decodeAvatar } from '../avatarMaker';
import { avatarSource } from '../profileAvatarPresets';

/** `fallback` shows when there is no avatar, while one is being drawn, and if a piece cannot load. */
export function useAvatarUrl(id: string | null | undefined, fallback?: string | null): string | undefined {
  const ready = avatarSource(id);
  const [made, setMade] = useState<{ id: string; url: string } | null>(null);
  useEffect(() => {
    const recipe = decodeAvatar(id);
    if (!id || !recipe) return undefined;
    let current = true;
    composeAvatar(recipe).then((url) => { if (current) setMade({ id, url }); }).catch(() => undefined);
    return () => { current = false; };
  }, [id]);
  return ready ?? (made && made.id === id ? made.url : undefined) ?? fallback ?? undefined;
}
