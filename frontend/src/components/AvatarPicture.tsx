import { useAvatarUrl } from '../hooks/useAvatarUrl';

/** The picture of a saved account, next to the name that already says whose it is. */
export function AvatarPicture({ avatarId, className }: { avatarId?: string | undefined; className?: string }): React.JSX.Element {
  return <img className={className} src={useAvatarUrl(avatarId, '/assets/avatars/painted/people-01.webp')} alt="" />;
}
