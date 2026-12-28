/** A main menu entry, shown in the header bar and, on narrow screens, in the sidenav. */
export interface NavLink {
  path: string;
  labelKey: string;
  icon: string;
}

export const NAV_LINKS: readonly NavLink[] = [
  { path: 'home', labelKey: 'shell.nav.home', icon: 'home' },
  { path: 'news', labelKey: 'shell.nav.news', icon: 'newspaper' },
  { path: 'reviews', labelKey: 'shell.nav.reviews', icon: 'rate_review' },
  { path: 'results', labelKey: 'shell.nav.results', icon: 'rate_review' },
];
