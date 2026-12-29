// The API sends session names in Hungarian. They are compared without accents, because the
// inline text guard rejects accented letters in source files.
function normalize(session: string): string {
  return session
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const SESSION_KEYS: Record<string, string> = {
  futam: 'standings.sessions.race',
  idomero: 'standings.sessions.qualifying',
  sprint: 'standings.sessions.sprint',
  'sprint idomero': 'standings.sessions.sprintQualifying',
};

/** Translation key of a session name; undefined for a name the client does not know. */
export function sessionKey(session: string): string | undefined {
  return SESSION_KEYS[normalize(session)];
}

export function isQualifying(session: string | null): boolean {
  return normalize(session ?? '').includes('idomero');
}
