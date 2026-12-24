/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const APP = join(process.cwd(), 'src/app');

// These still have inline text. Remove an entry once its text is in the translation files; never add one.
const ALLOWED = [
  'components/common/comment-composer',
  'components/common/comment-list',
  'components/common/feed-overview',
  'components/common/header',
  'components/common/polls-list',
  'components/common/recent-news-list',
  'components/common/series-filter',
  'components/common/sidenav',
  'components/dialogs/championship',
  'components/dialogs/confirmdialog',
  'components/dialogs/constructor',
  'components/dialogs/contract',
  'components/dialogs/driver',
  'components/dialogs/grand-prix',
  'components/dialogs/participations',
  'components/dialogs/poll',
  'components/ui',
  'pages/admin',
  'pages/article',
  'pages/articles',
  'pages/auth',
  'pages/home',
  'pages/serie',
  'pages/standings',
  'shared/nav-links.ts',
];

function isAllowed(file: string): boolean {
  return ALLOWED.some((entry) => file === entry || file.startsWith(`${entry}/`));
}

describe('Inline Hungarian text', () => {
  const files = readdirSync(APP, { recursive: true, encoding: 'utf8' })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => /\.(html|ts)$/.test(file) && !file.endsWith('.spec.ts'));

  it('scans the app sources', () => {
    expect(files).toContain('app.component.html');
    expect(files).toContain('app.config.ts');
  });

  it('is only in the folders that are still allowed', () => {
    const found = files
      .filter((file) => !isAllowed(file))
      .flatMap((file) =>
        readFileSync(join(APP, file), 'utf8')
          .split(/\r?\n/)
          .map((line, index) => ({ line, at: `${file}:${index + 1}` }))
          .filter(({ line }) => /[áéíóöőúüű]/i.test(line))
          .map(({ line, at }) => `${at} ${line.trim()}`),
      );

    expect(found, 'Move this text to public/i18n').toEqual([]);
  });
});
