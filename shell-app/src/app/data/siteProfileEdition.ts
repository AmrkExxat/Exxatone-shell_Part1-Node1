/** Two Site Profile demos share the screens. The route decides which one is open. */

export type SiteProfileEdition = 'current' | 'next';

export const SITE_PROFILE_NEXT_STORAGE_KEY = 'exxat.siteProfileD.next.v1';

export const SITE_PROFILE_EDITION_LABEL: Record<SiteProfileEdition, string> = {
  current: 'Site Profile',
  next: 'Site Profile',
};

/** Updated profile card order. Patient population lives inside Services and Specialities. */
export const NEXT_SECTION_ORDER = ['about', 'locations', 'contacts', 'capabilities', 'placement', 'opportunities', 'achievements', 'resources'] as const;

const NEXT_SECTION_LABEL: Record<string, string> = {
  capabilities: 'Services and Specialities',
  placement: 'Rotation guidelines',
  achievements: 'Achievements and Recognitions',
};

export function sectionLabel(id: string, edition: SiteProfileEdition, fallback: string) {
  if (edition !== 'next') return fallback;
  return NEXT_SECTION_LABEL[id] ?? fallback;
}

export function presentProfileCards<T extends { id: string; label: string; builtIn: boolean }>(cards: T[], edition: SiteProfileEdition): T[] {
  if (edition !== 'next') return cards;
  const rank = new Map<string, number>(NEXT_SECTION_ORDER.map((id, index) => [id, index]));
  const built = cards
    .filter((card) => card.builtIn && card.id !== 'population')
    .map((card) => ({ ...card, label: sectionLabel(card.id, edition, card.label) }))
    .sort((a, b) => (rank.get(a.id) ?? 99) - (rank.get(b.id) ?? 99));
  const custom = cards.filter((card) => !card.builtIn);
  return [...built, ...custom];
}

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
