// The API sends session names in Hungarian. They are compared without accents, because the
// inline text guard rejects accented letters in source files.
function normalize(session: string): string {
  return session
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function isQualifying(session: string | null): boolean {
  return normalize(session ?? '').includes('idomero');
}
