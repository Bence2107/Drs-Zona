/** A main menu entry, shown in the header bar and, on narrow screens, in the sidenav. */
export interface NavLink {
  path: string;
  label: string;
  icon: string;
}

export const NAV_LINKS: readonly NavLink[] = [
  { path: 'home', label: 'Főoldal', icon: 'home' },
  { path: 'news', label: 'Hírek', icon: 'newspaper' },
  { path: 'reviews', label: 'Összefoglalók', icon: 'rate_review' },
  { path: 'results', label: 'Eredmények', icon: 'rate_review' },
];
