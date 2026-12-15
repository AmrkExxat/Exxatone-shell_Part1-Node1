import { OPPORTUNITY_SEED, type DOpportunity } from './siteOpportunities';
import { visibleStaff } from './siteStaff';
import { SITE_LOCATIONS, locationSubtreeIds } from './siteLocations';
import { prototypeSite } from './site';
import {
  defaultCover,
  overviewText,
  type LocationSelection,
  type ProfileContact,
  type ProfileCover,
  type ProfileResource,
  type SiteProfileDraft,
  type Visibility,
} from './siteProfile';

export const SITE_PROFILE_D_STORAGE_KEY = 'exxat.siteProfileD.v1';

export type DMode = 'section' | 'public';

export type DCoverTone = 'soft' | 'banner';

export type DSection = 'about' | 'population' | 'locations' | 'capabilities' | 'placement' | 'staff' | 'opportunities' | 'achievements' | 'contacts' | 'resources';

export type DCapabilities = { specialties: string[]; disciplines: string[]; placementTypes: string[] };

export type DPlacement = { onboarding: string; rotationLength: string; capacity: string; scheduling: string };

export type DPopulation = { summary: string; points: string[] };

export type DAchievementGroup = 'Accreditations' | 'Awards' | 'Publications';

export type DAchievement = { id: string; group: DAchievementGroup; title: string; source: string; year: string };

export type DCustomCard = { id: string; title: string; body: string };

export type SiteProfileD = {
  mode: DMode;
  visitorAlerts: boolean;
  showVisibilitySettings: boolean;
  flags: Record<DSection, boolean>;
  visibility: Record<DSection, Visibility>;
  aboutHtml: string;
  organisationType: string;
  coverTone: DCoverTone;
  cover: ProfileCover;
  population: DPopulation;
  locationSelection: LocationSelection;
  capabilities: DCapabilities;
  placement: DPlacement;
  achievements: DAchievement[];
  contacts: ProfileContact[];
  resources: ProfileResource[];
  /** Staff record ids hidden from this profile. */
  staffHidden: string[];
  opportunities: DOpportunity[];
  /** Leo nudge ids the site dismissed. Cleared by Reset Database. */
  dismissedNudges: string[];
  customCards: DCustomCard[];
  /** How many cards, from the top, preview and the shared link include. */
  cardLimit: number;
  /** Built-in cards the site removed. Their content is kept so Undo can bring them back. */
  removedSections: DSection[];
};

/** Who is looking at the profile: people signed in to Exxat One, or anyone with the public link. */
export type DAudience = 'member' | 'public';

export type StoredSiteProfileD = { draft: SiteProfileD };

export const D_SECTIONS: DSection[] = ['about', 'population', 'locations', 'contacts', 'capabilities', 'placement', 'staff', 'opportunities', 'achievements', 'resources'];

/** Cover details, About us, Locations, and Contacts cannot be removed. */
export const D_REQUIRED: DSection[] = ['about', 'locations', 'contacts'];

export const D_SECTION_LABEL: Record<DSection, string> = {
  about: 'About us',
  population: 'Patient population',
  locations: 'Locations',
  capabilities: 'Clinical capabilities',
  placement: 'Placement information',
  staff: 'Staff',
  opportunities: 'Opportunities',
  achievements: 'Achievements and honours',
  contacts: 'Contacts',
  resources: 'Site resources',
};

/** About us and Locations always appear on the public profile. */
export const D_LOCKED: DSection[] = ['about', 'locations'];

export const D_ACHIEVEMENT_GROUPS: DAchievementGroup[] = ['Accreditations', 'Awards', 'Publications'];

const TOP_LOCATION_IDS = ['loc-bedlam', 'loc-pratt', 'loc-green-spring', 'loc-patapsco'];

/** Pin positions on the drawn map, as percentages of its width and height. */
const MAP_PINS: Record<string, { x: number; y: number }> = {
  'loc-bedlam': { x: 55, y: 52 },
  'loc-pratt': { x: 62, y: 47 },
  'loc-green-spring': { x: 34, y: 22 },
  'loc-patapsco': { x: 28, y: 72 },
};

const FALLBACK_PINS = [
  { x: 72, y: 30 },
  { x: 44, y: 38 },
  { x: 70, y: 70 },
  { x: 20, y: 44 },
];

export function mapPin(locationId: string, index: number) {
  return MAP_PINS[locationId] ?? FALLBACK_PINS[index % FALLBACK_PINS.length];
}

function aboutSeed() {
  return prototypeSite.aboutUsParagraphs.map((paragraph) => `<p>${paragraph}</p>`).join('');
}

function selectionFor(ids: string[]): LocationSelection {
  const selectedIds = ids.flatMap((id) => {
    const location = SITE_LOCATIONS.find((item) => item.id === id);
    return location ? locationSubtreeIds(location) : [id];
  });
  return { selectedIds, featuredIds: ids };
}

export function createSiteProfileDDraft(): SiteProfileD {
  return {
    mode: 'public',
    visitorAlerts: true,
    showVisibilitySettings: true,
    flags: { about: true, population: true, locations: true, capabilities: true, placement: true, staff: false, opportunities: true, achievements: true, contacts: true, resources: true },
    visibility: {
      about: 'both',
      population: 'both',
      locations: 'both',
      capabilities: 'both',
      placement: 'school',
      staff: 'school',
      opportunities: 'both',
      achievements: 'both',
      contacts: 'school',
      resources: 'public',
    },
    aboutHtml: aboutSeed(),
    organisationType: 'Teaching hospital',
    coverTone: 'soft',
    cover: defaultCover(),
    population: {
      summary: 'Bedlam Hospital looks after people from across Baltimore and the nearby counties. A placement here includes everyday clinic visits as well as patients who need a hospital bed.',
      points: [
        'Adults admitted for medical or surgical care',
        'People seen in the emergency department and sent home the same day',
        'Patients rebuilding strength on the rehabilitation units',
        'Ongoing and preventive care at the outpatient clinics',
      ],
    },
    locationSelection: selectionFor(TOP_LOCATION_IDS),
    capabilities: {
      specialties: ['Medical-Surgical', 'Emergency', 'Rehabilitation', 'Outpatient'],
      disciplines: ['Nursing', 'Physical Therapy'],
      placementTypes: ['Clinical rotations', 'Preceptorships', 'Cohort blocks'],
    },
    placement: {
      onboarding: 'Immunization records, a background check, and HIPAA training are due two weeks before the first shift.',
      rotationLength: 'Nursing cohorts run 6 to 8 weeks. Physical therapy placements run 8 to 12 weeks.',
      capacity: 'Up to 40 nursing students and 6 physical therapy students each term.',
      scheduling: 'The clinical education office confirms every schedule in Exxat One and sends placement mail from one address.',
    },
    achievements: [],
    contacts: [
      {
        id: 'contact-desk',
        name: 'Placement desk',
        designation: 'Clinical placements',
        email: prototypeSite.replyTo,
        category: 'Placements',
        included: true,
      },
      {
        id: 'contact-kierra',
        name: prototypeSite.senderName,
        designation: 'Primary contact',
        email: prototypeSite.senderEmail,
        category: 'Site',
        included: true,
      },
    ],
    resources: [
      {
        id: 'resource-orientation',
        name: 'Student orientation guide',
        description: 'What to bring, where to report, and who to call on the first day.',
        fileName: 'Bedlam-student-orientation.pdf',
      },
      {
        id: 'resource-onboarding',
        name: 'Onboarding checklist',
        description: 'Documents a school must return before a placement can start.',
        fileName: 'Bedlam-onboarding-checklist.pdf',
      },
    ],
    staffHidden: [],
    opportunities: OPPORTUNITY_SEED.map((item) => ({ ...item, disciplines: [...item.disciplines] })),
    dismissedNudges: [],
    customCards: [],
    cardLimit: 10,
    removedSections: [],
  };
}

export function createStoredSiteProfileD(): StoredSiteProfileD {
  return { draft: createSiteProfileDDraft() };
}

export function hydrateSiteProfileD(value: unknown): StoredSiteProfileD {
  if (!value || typeof value !== 'object') return createStoredSiteProfileD();
  const record = value as Partial<StoredSiteProfileD>;
  const seed = createSiteProfileDDraft();
  const incoming: Partial<SiteProfileD> = record.draft ?? {};
  return {
    draft: {
      ...seed,
      ...incoming,
      flags: { ...seed.flags, ...(incoming.flags ?? {}) },
      visibility: { ...seed.visibility, ...(incoming.visibility ?? {}) },
      coverTone: incoming.coverTone === 'banner' ? 'banner' : 'soft',
      cover: { ...seed.cover, ...(incoming.cover ?? {}) },
      population: {
        summary: incoming.population?.summary ?? seed.population.summary,
        points: Array.isArray(incoming.population?.points) ? incoming.population.points : seed.population.points,
      },
      capabilities: { ...seed.capabilities, ...(incoming.capabilities ?? {}) },
      placement: { ...seed.placement, ...(incoming.placement ?? {}) },
      locationSelection: incoming.locationSelection?.selectedIds?.length ? incoming.locationSelection : seed.locationSelection,
      achievements: Array.isArray(incoming.achievements) ? incoming.achievements : seed.achievements,
      contacts: Array.isArray(incoming.contacts) ? incoming.contacts : seed.contacts,
      resources: Array.isArray(incoming.resources) ? incoming.resources : seed.resources,
      staffHidden: Array.isArray(incoming.staffHidden) ? incoming.staffHidden.filter((id) => typeof id === 'string') : seed.staffHidden,
      opportunities: validOpportunities(incoming.opportunities, seed.opportunities),
      dismissedNudges: Array.isArray(incoming.dismissedNudges) ? incoming.dismissedNudges.filter((id) => typeof id === 'string') : seed.dismissedNudges,
      customCards: Array.isArray(incoming.customCards) ? incoming.customCards.filter((card) => card && card.id && card.title) : seed.customCards,
      cardLimit: hydratedCardLimit(incoming, seed.cardLimit),
      removedSections: Array.isArray(incoming.removedSections)
        ? incoming.removedSections.filter((id): id is DSection => D_SECTIONS.includes(id) && id !== 'about' && id !== 'locations')
        : seed.removedSections,
    },
  };
}

/** Lets D reuse the A/B/C drawers, which read a SiteProfileDraft. */
export function toSiteProfileDraft(profile: SiteProfileD): SiteProfileDraft {
  return {
    setupStarted: true,
    overviewSaved: overviewText(profile.aboutHtml).length > 0,
    overviewHtml: profile.aboutHtml,
    visibility: {
      stats: 'both',
      overview: profile.visibility.about,
      details: 'both',
      locations: profile.visibility.locations,
      contacts: profile.visibility.contacts,
      resources: profile.visibility.resources,
    },
    stamps: {},
    cover: profile.cover,
    statsActive: false,
    details: {
      totalLocations: SITE_LOCATIONS.length,
      geographicDistribution: 'Baltimore, Maryland',
      disciplines: profile.capabilities.disciplines.join(', '),
      specialties: profile.capabilities.specialties.join(', '),
      governance: '',
      pricing: '',
    },
    locations: [],
    locationSelection: profile.locationSelection,
    contacts: profile.contacts,
    resources: profile.resources,
  };
}

export function includedDContacts(profile: SiteProfileD) {
  return profile.contacts.filter((contact) => contact.included && contact.name.trim());
}

function sectionDone(profile: SiteProfileD, id: DSection) {
  if (id === 'about') return overviewText(profile.aboutHtml).length > 0;
  if (id === 'population') return profile.population.summary.trim().length > 0 || profile.population.points.some((point) => point.trim());
  if (id === 'locations') return SITE_LOCATIONS.some((location) => location.active);
  if (id === 'capabilities') return profile.capabilities.specialties.length + profile.capabilities.disciplines.length > 0;
  if (id === 'placement') return Object.values(profile.placement).some((value) => value.trim());
  if (id === 'staff') return visibleStaff(profile.staffHidden).length > 0;
  if (id === 'opportunities') return profile.opportunities.length > 0;
  if (id === 'achievements') return profile.achievements.length > 0;
  if (id === 'contacts') return includedDContacts(profile).length > 0;
  return profile.resources.length > 0;
}

/** Built-in cards the site still has, in display order. */
export function activeSections(profile: SiteProfileD): DSection[] {
  return D_SECTIONS.filter((id) => !profile.removedSections.includes(id));
}

export function completionRows(profile: SiteProfileD) {
  return activeSections(profile).map((id) => ({ id, label: D_SECTION_LABEL[id], done: sectionDone(profile, id) }));
}

export function completionPercent(profile: SiteProfileD) {
  const rows = completionRows(profile);
  return Math.round((rows.filter((row) => row.done).length / rows.length) * 100);
}

/** With Overall public visibility off only signed-in Exxat people can open the profile. */
export function resolveAudience(profile: SiteProfileD, requested: DAudience | null): DAudience {
  if (!profile.showVisibilitySettings) return 'member';
  return requested ?? 'public';
}

/** Edit lists every card. Exxat members see every card. The public sees only the cards switched on. */
export function visibleSections(profile: SiteProfileD, view: 'edit' | DAudience): DSection[] {
  const active = activeSections(profile);
  if (view !== 'public') return active;
  return active.filter((id) => D_LOCKED.includes(id) || profile.flags[id]);
}

export type DListedCard = { id: string; label: string; builtIn: boolean };

const OPPORTUNITY_STATUSES = ['open', 'closing', 'full'];
const OPPORTUNITY_KINDS = ['availability', 'observership', 'job'];

function validOpportunities(value: unknown, fallback: DOpportunity[]) {
  if (!Array.isArray(value)) return fallback;
  const kept = value.filter(
    (item): item is DOpportunity =>
      Boolean(item) &&
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      OPPORTUNITY_KINDS.includes(item.type) &&
      OPPORTUNITY_STATUSES.includes(item.status),
  );
  if (value.length > 0 && kept.length === 0) return fallback;
  return kept;
}

/** Profiles saved before Staff and Opportunities existed keep their later cards in view. */
function hydratedCardLimit(incoming: Partial<SiteProfileD>, fallback: number) {
  const stored = typeof incoming.cardLimit === 'number' && Number.isFinite(incoming.cardLimit) ? incoming.cardLimit : null;
  if (Array.isArray(incoming.opportunities)) return clampCardLimit(stored ?? fallback);
  if (stored == null) return clampCardLimit(fallback);
  return clampCardLimit(stored + 2);
}

export function clampCardLimit(value: unknown, fallback = 10) {
  const number = typeof value === 'number' ? value : fallback;
  if (!Number.isFinite(number)) return fallback;
  return Math.min(24, Math.max(1, Math.round(number)));
}

/** Built-in sections, then cards the site added. Preview and share keep the first `cardLimit`. */
export function listedCards(profile: SiteProfileD, view: 'edit' | DAudience): DListedCard[] {
  const built = visibleSections(profile, view).map((id) => ({ id, label: D_SECTION_LABEL[id], builtIn: true }));
  const custom = profile.customCards
    .filter((card) => card.title.trim())
    .map((card) => ({ id: card.id, label: card.title.trim(), builtIn: false }));
  const all = [...built, ...custom];
  if (view === 'edit') return all;
  return all.slice(0, clampCardLimit(profile.cardLimit));
}

/** How many cards an audience sees, and why the rest are hidden. */
export function previewSummary(profile: SiteProfileD, audience: DAudience) {
  const custom = profile.customCards.filter((card) => card.title.trim()).length;
  const total = activeSections(profile).length + custom;
  const visible = visibleSections(profile, audience).length + custom;
  const shown = Math.min(visible, clampCardLimit(profile.cardLimit));
  return { total, shown, hiddenByVisibility: total - visible, hiddenByLimit: visible - shown };
}
