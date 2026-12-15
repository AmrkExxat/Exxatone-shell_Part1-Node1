import { OPPORTUNITY_SEED } from './siteOpportunities';
import { SITE_LOCATIONS, locationCounts } from './siteLocations';
import { SITE_STAFF, STAFF_TEAMS } from './siteStaff';
import { prototypeSite } from './site';
import { overviewText } from './siteProfile';
import {
  createSiteProfileDDraft,
  D_SECTION_LABEL,
  D_SECTIONS,
  type DAchievement,
  type DSection,
  type SiteProfileD,
} from './siteProfileD';

export type LeoBasics = { website: string; ein: string; aboutHtml: string };
export type LeoDecision = 'pending' | 'accepted' | 'skipped';
export type ReviewKey = 'cover' | DSection;

/** Cover details, then the profile cards in display order. */
export const REVIEW_KEYS: ReviewKey[] = ['cover', ...D_SECTIONS];

/** Sections Leo writes. About us and Locations come from the basics. */
export const LEO_DRAFTED: DSection[] = ['population', 'capabilities', 'placement', 'achievements', 'contacts', 'resources'];

/** Sections copied from Exxat records. They can be skipped, and Leo does not regenerate them. */
export const LEO_FROM_RECORDS: DSection[] = ['staff', 'opportunities'];

export const READING_STEPS = [
  'Reading bedlam website',
  'Checking EIN and organisation details',
  'Summarising About us',
  `Mapping ${SITE_LOCATIONS.length} locations, departments and units`,
  `Reading staff directory (${SITE_STAFF.length} people, ${STAFF_TEAMS.length} teams)`,
  'Gathering availabilities, observerships and jobs',
  'Drafting sections',
];

export function initialBasics(): LeoBasics {
  return {
    website: prototypeSite.website,
    ein: prototypeSite.ein,
    aboutHtml: prototypeSite.aboutUsParagraphs.map((paragraph) => `<p>${paragraph}</p>`).join(''),
  };
}

export function basicsChanged(basics: LeoBasics) {
  const start = initialBasics();
  return basics.website !== start.website || basics.ein !== start.ein || basics.aboutHtml !== start.aboutHtml;
}

export function locationSummary() {
  const departments = SITE_LOCATIONS.reduce((total, location) => total + locationCounts(location).departments, 0);
  const units = SITE_LOCATIONS.reduce((total, location) => total + locationCounts(location).units, 0);
  return `${SITE_LOCATIONS.length} locations found in Exxat · ${departments} departments · ${units} units`;
}

function websiteLabel(website: string) {
  return website.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
}

export function coldStart(basics: LeoBasics): SiteProfileD {
  const seed = createSiteProfileDDraft();
  const website = basics.website.trim();
  return {
    ...seed,
    aboutHtml: basics.aboutHtml,
    population: { summary: '', points: [] },
    capabilities: { specialties: [], disciplines: [], placementTypes: [] },
    placement: { onboarding: '', rotationLength: '', capacity: '', scheduling: '' },
    achievements: [],
    contacts: [],
    resources: [],
    removedSections: [...LEO_DRAFTED, ...LEO_FROM_RECORDS],
    staffHidden: [],
    opportunities: OPPORTUNITY_SEED.map((item) => ({ ...item, disciplines: [...item.disciplines] })),
    cover: {
      ...seed.cover,
      ein: basics.ein.trim() || seed.cover.ein,
      website: website || seed.cover.website,
      websiteLabel: websiteLabel(website) || seed.cover.websiteLabel,
    },
  };
}

export const ACHIEVEMENTS_A: DAchievement[] = [
  { id: 'leo-joint', group: 'Accreditations', title: 'Joint Commission accredited', source: 'The Joint Commission', year: '2024' },
  { id: 'leo-magnet', group: 'Awards', title: 'Magnet recognition', source: 'ANCC', year: '2023' },
];

const ACHIEVEMENTS_B: DAchievement[] = [
  { id: 'leo-stroke', group: 'Accreditations', title: 'Primary Stroke Center', source: 'The Joint Commission', year: '2025' },
  { id: 'leo-teaching', group: 'Awards', title: 'Teaching hospital of the year, Maryland', source: 'Maryland Hospital Association', year: '2024' },
  { id: 'leo-paper', group: 'Publications', title: 'Cohort onboarding in a downtown teaching hospital', source: 'Journal of Clinical Education', year: '2023' },
];

function drafted(variant: 0 | 1): Pick<SiteProfileD, 'population' | 'capabilities' | 'placement' | 'achievements' | 'contacts' | 'resources'> {
  const seed = createSiteProfileDDraft();
  if (variant === 0) {
    return {
      population: seed.population,
      capabilities: seed.capabilities,
      placement: seed.placement,
      achievements: ACHIEVEMENTS_A,
      contacts: seed.contacts,
      resources: seed.resources,
    };
  }
  return {
    population: {
      summary: 'Most people Leo found on the public site live in Baltimore City or the neighbouring counties, and they come for both planned care and urgent visits.',
      points: ['Medical and surgical inpatients', 'Same-day emergency visits', 'Rehabilitation after a hospital stay', 'Community clinics for ongoing care'],
    },
    capabilities: {
      specialties: ['Critical care', 'Cardiology', 'Women’s health', 'Behavioural health'],
      disciplines: ['Nursing', 'Physical Therapy', 'Occupational Therapy'],
      placementTypes: ['Individual preceptorships', 'Cohort blocks', 'Observation days'],
    },
    placement: {
      onboarding: 'Schools send immunizations, a background check, and HIPAA training at least ten days before day one.',
      rotationLength: 'Most nursing blocks last 8 weeks. Therapy placements are arranged one student at a time.',
      capacity: 'About 36 nursing students and 8 therapy students each term.',
      scheduling: 'Schedules are confirmed in Exxat One. Students receive one confirmation email from the clinical education office.',
    },
    achievements: ACHIEVEMENTS_B,
    contacts: [
      {
        id: 'leo-office',
        name: 'Clinical education office',
        designation: 'Placements',
        email: prototypeSite.replyTo,
        category: 'Placements',
        included: true,
      },
    ],
    resources: [
      {
        id: 'leo-first-day',
        name: 'First day at Bedlam',
        description: 'Where to park, where to report, and who meets students on arrival.',
        fileName: 'Bedlam-first-day.pdf',
      },
    ],
  };
}

export function withVariant(profile: SiteProfileD, section: DSection, variant: 0 | 1): SiteProfileD {
  const content = drafted(variant);
  if (section === 'population') return { ...profile, population: content.population };
  if (section === 'capabilities') return { ...profile, capabilities: content.capabilities };
  if (section === 'placement') return { ...profile, placement: content.placement };
  if (section === 'achievements') return { ...profile, achievements: content.achievements };
  if (section === 'contacts') return { ...profile, contacts: content.contacts };
  if (section === 'resources') return { ...profile, resources: content.resources };
  return profile;
}

export function applyDrafted(profile: SiteProfileD, variants: Partial<Record<DSection, 0 | 1>>): SiteProfileD {
  return LEO_DRAFTED.reduce((current, section) => withVariant(current, section, variants[section] ?? 0), profile);
}

/** About us and Locations stay. Other cards appear only after the user accepts them. */
export function reviewPreview(working: SiteProfileD, decisions: Partial<Record<ReviewKey, LeoDecision>>): SiteProfileD {
  const optional = [...LEO_DRAFTED, ...LEO_FROM_RECORDS];
  const removed = optional.filter((id) => decisions[id] !== 'accepted');
  return { ...working, removedSections: removed };
}

export function fromRecords(key: ReviewKey) {
  return key !== 'cover' && LEO_FROM_RECORDS.includes(key);
}

export function canRegenerate(key: ReviewKey): key is DSection {
  return key !== 'cover' && !fromBasics(key) && !fromRecords(key);
}

export function emptyDecisions(): Record<ReviewKey, LeoDecision> {
  return Object.fromEntries(REVIEW_KEYS.map((key) => [key, 'pending'])) as Record<ReviewKey, LeoDecision>;
}

export function reviewLabel(key: ReviewKey) {
  return key === 'cover' ? 'Cover details' : D_SECTION_LABEL[key];
}

export function fromBasics(key: ReviewKey) {
  return key === 'cover' || key === 'about' || key === 'locations';
}

export function canSkip(key: ReviewKey) {
  return key !== 'cover' && key !== 'about' && key !== 'locations';
}

export function sourceHint(key: ReviewKey) {
  if (key === 'cover') return 'From your website and EIN';
  if (key === 'about') return 'From bedlamhospital.org/about';
  if (key === 'locations') return 'From Exxat location records';
  if (key === 'staff') return 'From Exxat staff records';
  if (key === 'opportunities') return 'From Exxat availabilities, observerships and jobs';
  if (key === 'population') return 'Drafted from public pages about who Bedlam cares for';
  if (key === 'capabilities') return 'Drafted from services listed on the website';
  if (key === 'placement') return 'Drafted from typical teaching-hospital placement terms';
  if (key === 'achievements') return 'Drafted from public accreditation listings';
  if (key === 'contacts') return 'Drafted from the clinical education office';
  return 'Drafted from documents schools usually need';
}

export function sectionSnippet(profile: SiteProfileD, key: ReviewKey) {
  if (key === 'cover') return `${profile.cover.name} · EIN ${profile.cover.ein}`;
  if (key === 'about') return overviewText(profile.aboutHtml);
  if (key === 'locations') return locationSummary();
  if (key === 'staff') return `${SITE_STAFF.length} staff across ${STAFF_TEAMS.length} teams`;
  if (key === 'opportunities') {
    const availabilities = profile.opportunities.filter((item) => item.type === 'availability').length;
    const observerships = profile.opportunities.filter((item) => item.type === 'observership').length;
    const jobs = profile.opportunities.filter((item) => item.type === 'job').length;
    return `${availabilities} availabilities · ${observerships} observerships · ${jobs} jobs`;
  }
  if (key === 'population') return profile.population.summary;
  if (key === 'capabilities') return [...profile.capabilities.specialties, ...profile.capabilities.disciplines].join(', ');
  if (key === 'placement') return profile.placement.onboarding;
  if (key === 'achievements') return profile.achievements.map((item) => item.title).join(', ');
  if (key === 'contacts') return profile.contacts.filter((contact) => contact.included).map((contact) => contact.name).join(', ');
  return profile.resources.map((resource) => resource.name).join(', ');
}
