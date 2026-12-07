import { UserProfileResponse } from '../api/models/user-profile-response';
import { avatarOrDefault, DEFAULT_AVATAR, profileAvatar } from './avatar';

const profile = (fields: Partial<UserProfileResponse>): UserProfileResponse => ({
  email: null,
  fullName: null,
  role: null,
  username: null,
  ...fields,
});

describe('avatar helpers', () => {
  it('uses the given avatar or falls back to the default', () => {
    expect(avatarOrDefault('/uploads/a.jpg')).toBe('/uploads/a.jpg');
    expect(avatarOrDefault(null)).toBe(DEFAULT_AVATAR);
    expect(avatarOrDefault(undefined)).toBe(DEFAULT_AVATAR);
  });

  it('uses the profile avatar only when the profile has one', () => {
    expect(profileAvatar(profile({ hasAvatar: true, avatarUrl: '/uploads/me.jpg' }))).toBe(
      '/uploads/me.jpg',
    );
    expect(profileAvatar(profile({ hasAvatar: false, avatarUrl: '/uploads/me.jpg' }))).toBe(
      DEFAULT_AVATAR,
    );
    expect(profileAvatar(profile({ hasAvatar: true, avatarUrl: null }))).toBe(DEFAULT_AVATAR);
    expect(profileAvatar(null)).toBe(DEFAULT_AVATAR);
  });
});
