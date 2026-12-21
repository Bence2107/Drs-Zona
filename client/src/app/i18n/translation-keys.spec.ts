import en from '../../../public/i18n/en.json';
import hu from '../../../public/i18n/hu.json';

function keysOf(value: object, prefix = ''): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'object' && child !== null
      ? keysOf(child, `${prefix}${key}.`)
      : `${prefix}${key}`,
  );
}

// The admin scope is Hungarian only, so it has no English file to compare
describe('Translation files', () => {
  it('have the same keys in Hungarian and English', () => {
    expect(keysOf(en).sort()).toEqual(keysOf(hu).sort());
  });
});
