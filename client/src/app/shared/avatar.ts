import { UserProfileResponse } from '../api/models/user-profile-response';

export const DEFAULT_AVATAR = 'img/user/avatars/avatar.jpg';

/** Avatar of another user, e.g. a comment or article author. */
export function avatarOrDefault(url: string | null | undefined): string {
  return url ?? DEFAULT_AVATAR;
}

/** Avatar of a signed-in profile, which may have uploaded none. */
export function profileAvatar(profile: UserProfileResponse | null | undefined): string {
  return profile?.hasAvatar && profile.avatarUrl ? profile.avatarUrl : DEFAULT_AVATAR;
}
