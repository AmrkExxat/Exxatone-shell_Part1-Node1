import { prototypeSite } from './site';
import { SITE_LOCATIONS, locationSubtreeIds } from './siteLocations';

/** One audience setting covers an entire profile card. */
export type Visibility = 'school' | 'public' | 'both';

export type ProfileAudience = 'school' | 'public';

export type SectionId = 'stats' | 'overview' | 'details' | 'locations' | 'contacts' | 'resources';

export type CardStatus = 'not-started' | 'incomplete' | 'complete';

export type ProfilePhase = 'not-started' | 'in-progress' | 'ready' | 'published' | 'updated';

export type ProfileStamp = { by: string; at: string };

export type ProfileDetails = {
  totalLocations: number;
  geographicDistribution: string;
  disciplines: string;
  specialties: string;
  governance: string;
  pricing: string;
};

export type ProfileLocation = {
  id: string;
  name: string;
  address: string;
  active: boolean;
  headquarters: boolean;
};

export type LocationSelection = {
  selectedIds: string[];
  featuredIds: string[];
};

export type ProfileContact = {
  id: string;
  name: string;
  designation: string;
  email: string;
  category: string;
  included: boolean;
};

export type ProfileResource = {
  id: string;
  name: string;
  description: string;
  fileName: string;
};

export type CoverBanner = 'harbor' | 'clinic' | 'campus';

export type ProfileCover = {
  banner: CoverBanner;
  bannerImage: string;
  logoImage: string;
  name: string;
  alias: string;
  ein: string;
  address: string;
  website: string;
  websiteLabel: string;
  contactName: string;
  contactPhone: string;
};

export type SiteProfileDraft = {
  setupStarted: boolean;
  overviewSaved: boolean;
  overviewHtml: string;
  visibility: Record<SectionId, Visibility>;
  stamps: Partial<Record<SectionId, ProfileStamp>>;
  cover: ProfileCover;
  coverStamp?: ProfileStamp;
  statsActive: boolean;
  details: ProfileDetails;
  locations: ProfileLocation[];
  locationSelection: LocationSelection;
  contacts: ProfileContact[];
  resources: ProfileResource[];
};

export type StoredSiteProfile = {
  draft: SiteProfileDraft;
  published: SiteProfileDraft | null;
  publishedAt: string | null;
};

export const SITE_PROFILE_STORAGE_KEY = 'exxat.siteProfile.v1';

export const PROFILE_SECTIONS: { id: SectionId; name: string; description: string }[] = [
  {
    id: 'stats',
    name: 'Stats',
    description: 'Key operational and placement metrics, calculated from Exxat One.',
  },
  {
    id: 'overview',
    name: 'Overview',
    description: 'A free-form introduction. There are no required subsections.',
  },
  {
    id: 'details',
    name: 'Details',
    description: 'Organization and clinical information, reused from Site Configuration where it already exists.',
  },
  {
    id: 'locations',
    name: 'Locations',
    description: 'Physical locations already configured for this site.',
  },
  {
    id: 'contacts',
    name: 'Contacts',
    description: 'People schools and partners can reach.',
  },
  {
    id: 'resources',
    name: 'Site Resources',
    description: 'Documents and resources the site chooses to share.',
  },
];

export const PROFILE_STATS = [
  { id: 'placements', value: '1,284', label: 'Total placements logged' },
  { id: 'availabilities', value: '36', label: 'Active availabilities this term' },
  { id: 'approval', value: '92%', label: 'Operational approval rate' },
  { id: 'confirmation', value: '88%', label: 'Placement confirmation rate' },
  { id: 'onboarding', value: '76%', label: 'Onboarding completion rate' },
] as const;

const DEFAULT_VISIBILITY: Record<SectionId, Visibility> = {
  stats: 'both',
  overview: 'both',
  details: 'school',
  locations: 'both',
  contacts: 'school',
  resources: 'public',
};

export function visibilityLabel(visibility: Visibility) {
  if (visibility === 'school') return 'Schools on Exxat One';
  if (visibility === 'public') return 'Public';
  return 'Both';
}

export function phaseLabel(phase: ProfilePhase) {
  if (phase === 'not-started') return 'Not Started';
  if (phase === 'in-progress') return 'In Progress';
  if (phase === 'ready') return 'Ready to Publish';
  if (phase === 'published') return 'Published';
  return 'Updated';
}

export function cardStatusLabel(status: CardStatus) {
  if (status === 'not-started') return 'Not Started';
  if (status === 'incomplete') return 'Incomplete';
  return 'Complete';
}

export function overviewText(html: string) {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export function overviewReady(draft: SiteProfileDraft) {
  return draft.overviewSaved && overviewText(draft.overviewHtml).length > 0;
}

export function detailsReady(details: ProfileDetails) {
  return (
    details.totalLocations > 0 &&
    details.disciplines.trim().length > 0 &&
    details.governance.trim().length > 0
  );
}

export function includedContacts(draft: SiteProfileDraft) {
  return draft.contacts.filter((contact) => contact.included && contact.name.trim() && contact.email.trim());
}

export function savedResources(draft: SiteProfileDraft) {
  return draft.resources.filter((resource) => resource.name.trim() && resource.fileName.trim());
}

export function cardStatus(draft: SiteProfileDraft, id: SectionId): CardStatus {
  if (!draft.setupStarted) return 'not-started';
  if (id === 'stats') return 'complete';
  if (id === 'overview') return overviewReady(draft) ? 'complete' : 'not-started';
  if (id === 'details') return detailsReady(draft.details) ? 'complete' : 'incomplete';
  if (id === 'locations') return draft.locationSelection.selectedIds.length > 0 ? 'complete' : 'not-started';
  if (id === 'contacts') return includedContacts(draft).length > 0 ? 'complete' : 'not-started';
  return savedResources(draft).length > 0 ? 'complete' : 'not-started';
}

export function completionPercent(draft: SiteProfileDraft) {
  if (!draft.setupStarted) return 0;
  const done = PROFILE_SECTIONS.filter((section) => cardStatus(draft, section.id) === 'complete').length;
  return Math.round((done / PROFILE_SECTIONS.length) * 100);
}

export function defaultCover(): ProfileCover {
  return {
    banner: 'harbor',
    bannerImage: '',
    logoImage: '',
    name: prototypeSite.name,
    alias: prototypeSite.aliasName,
    ein: prototypeSite.ein,
    address: prototypeSite.addressLines.join(', '),
    website: prototypeSite.website,
    websiteLabel: prototypeSite.websiteLabel,
    contactName: prototypeSite.senderName,
    contactPhone: prototypeSite.phone,
  };
}

const SEED_LOCATION_IDS = ['loc-bedlam', 'loc-pratt', 'loc-green-spring', 'loc-patapsco'];

export function defaultLocationSelection(locations: ProfileLocation[] = []): LocationSelection {
  const known = new Set(SITE_LOCATIONS.map((location) => location.id));
  const selected = locations.map((location) => location.id).filter((id) => known.has(id));
  const roots = selected.length ? selected : SEED_LOCATION_IDS;
  const selectedIds = roots.flatMap((id) => {
    const location = SITE_LOCATIONS.find((item) => item.id === id);
    return location ? locationSubtreeIds(location) : [id];
  });
  return { selectedIds, featuredIds: roots.slice(0, 5) };
}

export function withProfileCover(draft: SiteProfileDraft): SiteProfileDraft {
  const locations = Array.isArray(draft.locations) ? draft.locations : [];
  return {
    ...draft,
    cover: { ...defaultCover(), ...(draft.cover ?? {}) },
    statsActive: draft.statsActive !== false,
    locations,
    locationSelection: draft.locationSelection?.selectedIds
      ? {
          selectedIds: draft.locationSelection.selectedIds,
          featuredIds: (draft.locationSelection.featuredIds ?? []).slice(0, 5),
        }
      : defaultLocationSelection(locations),
  };
}

export function profileContentKey(draft: SiteProfileDraft) {
  const covered = withProfileCover(draft);
  return JSON.stringify({
    visibility: covered.visibility,
    overviewSaved: covered.overviewSaved,
    overviewHtml: covered.overviewHtml,
    cover: covered.cover,
    statsActive: covered.statsActive,
    details: covered.details,
    locationSelection: covered.locationSelection,
    contacts: covered.contacts,
    resources: covered.resources,
  });
}

export function profilePhase(draft: SiteProfileDraft, published: SiteProfileDraft | null): ProfilePhase {
  if (!draft.setupStarted) return 'not-started';
  if (!overviewReady(draft)) return 'in-progress';
  if (!published) return 'ready';
  if (profileContentKey(draft) !== profileContentKey(published)) return 'updated';
  return 'published';
}

export function visibleTo(visibility: Visibility, audience: ProfileAudience) {
  return visibility === 'both' || visibility === audience;
}

export function sectionHasContent(draft: SiteProfileDraft, id: SectionId) {
  if (id === 'stats') return draft.statsActive;
  if (id === 'overview') return overviewText(draft.overviewHtml).length > 0;
  if (id === 'details') return detailsReady(draft.details);
  if (id === 'locations') return draft.locationSelection.selectedIds.length > 0;
  if (id === 'contacts') return includedContacts(draft).length > 0;
  return savedResources(draft).length > 0;
}

export function sectionShown(draft: SiteProfileDraft, id: SectionId, audience: ProfileAudience) {
  return visibleTo(draft.visibility[id], audience) && sectionHasContent(draft, id);
}

export function createSiteProfileSeed(): StoredSiteProfile {
  return {
    published: null,
    publishedAt: null,
    draft: {
      setupStarted: false,
      overviewSaved: false,
      overviewHtml: '',
      visibility: { ...DEFAULT_VISIBILITY },
      stamps: {},
      cover: defaultCover(),
      statsActive: true,
      details: {
        totalLocations: prototypeSite.totalLocations,
        geographicDistribution: 'Baltimore, Maryland',
        disciplines: 'Nursing, Physical Therapy',
        specialties: 'Medical-Surgical, Emergency, Rehabilitation, Outpatient',
        governance:
          'Teaching hospital. The clinical education office confirms schedules, tracks onboarding, and is the single sender for placement mail.',
        pricing: 'Not applicable',
      },
      locations: [
        {
          id: 'loc-bedlam',
          name: 'Bedlam Hospital',
          address: '700 West Pratt Street, Baltimore, MD 21201',
          active: true,
          headquarters: true,
        },
        {
          id: 'loc-pratt',
          name: 'Pratt Street Clinic',
          address: '200 West Pratt Street, Baltimore, MD 21201',
          active: true,
          headquarters: false,
        },
        {
          id: 'loc-green-spring',
          name: 'Green Spring Surgery Center',
          address: '2700 Quarry Lake Drive, Baltimore, MD 21209',
          active: true,
          headquarters: false,
        },
        {
          id: 'loc-patapsco',
          name: 'Patapsco Community Hospital',
          address: '4660 Wilkens Avenue, Baltimore, MD 21229',
          active: false,
          headquarters: false,
        },
      ],
      contacts: [
        {
          id: 'contact-kierra',
          name: prototypeSite.senderName,
          designation: 'Clinical Education Coordinator',
          email: prototypeSite.senderEmail,
          category: 'Clinical education',
          included: false,
        },
        {
          id: 'contact-desk',
          name: 'Placement desk',
          designation: 'Clinical placements',
          email: prototypeSite.replyTo,
          category: 'Placements',
          included: false,
        },
      ],
      resources: [],
      locationSelection: defaultLocationSelection(),
    },
  };
}

export function isStoredSiteProfile(value: unknown): value is StoredSiteProfile {
  if (!value || typeof value !== 'object') return false;
  const record = value as StoredSiteProfile;
  return Boolean(
    record.draft?.visibility &&
      record.draft.details &&
      (Array.isArray(record.draft.locations) || record.draft.locationSelection),
  );
}
