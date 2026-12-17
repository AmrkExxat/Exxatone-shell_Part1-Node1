/** Two Site Profile demos share the screens. The route decides which one is open. */

export type SiteProfileEdition = 'current' | 'next';

export const SITE_PROFILE_NEXT_STORAGE_KEY = 'exxat.siteProfileD.next.v1';

export const SITE_PROFILE_EDITION_LABEL: Record<SiteProfileEdition, string> = {
  current: 'Site Profile',
  next: 'Site Profile (updated)',
};

export function editionFromPath(pathname: string): SiteProfileEdition {
  return /\/site-profile-next(?:\/|$)/.test(pathname) || /\/d-next(?:\/|$)/.test(pathname) ? 'next' : 'current';
}

export function siteProfileBase(siteId: string, edition: SiteProfileEdition) {
  return `/site/${siteId}/${edition === 'next' ? 'site-profile-next' : 'site-profile'}`;
}

export function publicProfilePath(siteId: string, edition: SiteProfileEdition) {
  return `/profile/${siteId}/${edition === 'next' ? 'd-next' : 'd'}`;
}

const CHOICE_KEY = 'exxat.siteProfile.edition';

/** Account-menu choice. Home and Site Configuration follow it. Updated is the default. */
export function selectedEdition(): SiteProfileEdition {
  if (typeof sessionStorage === 'undefined') return 'next';
  return sessionStorage.getItem(CHOICE_KEY) === 'current' ? 'current' : 'next';
}

export function selectEdition(edition: SiteProfileEdition) {
  sessionStorage.setItem(CHOICE_KEY, edition);
}
