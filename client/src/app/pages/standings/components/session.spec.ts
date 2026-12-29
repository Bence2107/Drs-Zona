import en from '../../../../../public/i18n/en.json';
import { sessionKey } from './session';

describe('sessionKey', () => {
  it.each([
    ['Futam', 'Race'],
    ['Időmérő', 'Qualifying'],
    ['Sprint', 'Sprint'],
    ['Sprint Időmérő', 'Sprint Qualifying'],
  ])('finds the translation of %s', (session, english) => {
    const name = sessionKey(session)?.replace('standings.sessions.', '');

    expect(en.standings.sessions[name as keyof typeof en.standings.sessions]).toBe(english);
  });

  it('has no key for a session it does not know', () => {
    expect(sessionKey('Practice')).toBeUndefined();
  });
});
