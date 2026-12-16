import { OPPORTUNITY_SEED } from './siteOpportunities';
import { SITE_LOCATIONS } from './siteLocations';
import {
  createSiteProfileDDraft,
  D_FILLABLE,
  sectionFilled,
  type DAchievement,
  type DLeoSource,
  type DSection,
  type SiteProfileD,
} from './siteProfileD';

export const READING_STEPS = [
  'Reading bedlamhospital.org',
  `Checking ${SITE_LOCATIONS.length} locations, departments and units`,
  'Reading contacts and records from Exxat',
  'Gathering availabilities, observerships and jobs',
  'Drafting your sections',
];

export const ACHIEVEMENTS_A: DAchievement[] = [
  { id: 'leo-joint', group: 'Accreditations', title: 'Joint Commission accredited', source: 'The Joint Commission', year: '2024' },
  { id: 'leo-magnet', group: 'Awards', title: 'Magnet recognition', source: 'ANCC', year: '2023' },
];

const RECORD_SECTIONS: DSection[] = ['opportunities'];

/** Sections the composer chips can add a line for. */
export const NOTE_SECTIONS: DSection[] = ['capabilities', 'placement', 'population', 'achievements', 'resources'];

export const NOTE_LABEL: Partial<Record<DSection, string>> = {
  capabilities: 'Clinical capabilities',
  placement: 'Placement information',
  population: 'Patient population',
  achievements: 'Achievements',
  resources: 'Site resources',
};

const DISCIPLINES = ['Nursing', 'Physical Therapy', 'Occupational Therapy', 'Medicine'];

/** Leo's draft for one section, taken from what Bedlam already publishes and Exxat already holds. */
function draftContent(id: DSection): Partial<SiteProfileD> {
  const full = createSiteProfileDDraft();
  if (id === 'population') return { population: full.population };
  if (id === 'capabilities') return { capabilities: full.capabilities };
  if (id === 'placement') return { placement: full.placement };
  if (id === 'opportunities') return { opportunities: OPPORTUNITY_SEED.map((item) => ({ ...item, disciplines: [...item.disciplines] })) };
  if (id === 'achievements') return { achievements: ACHIEVEMENTS_A.map((item) => ({ ...item })) };
  if (id === 'resources') return { resources: full.resources.map((resource) => ({ ...resource })) };
  return {};
}

function sourceFor(id: DSection): DLeoSource {
  return RECORD_SECTIONS.includes(id) ? 'records' : 'website';
}

function withPending(profile: SiteProfileD, ids: DSection[], sources: Partial<Record<DSection, DLeoSource>>): SiteProfileD {
  const pending = [...profile.leoPending, ...ids.filter((id) => !profile.leoPending.includes(id))];
  return { ...profile, leoPending: pending, leoSource: { ...profile.leoSource, ...sources } };
}

/** One empty section, drafted by Leo and waiting for Keep or Remove. */
export function draftSection(profile: SiteProfileD, id: DSection): SiteProfileD {
  if (!D_FILLABLE.includes(id)) return profile;
  const next = { ...profile, ...draftContent(id), removedSections: profile.removedSections.filter((item) => item !== id) };
  return withPending(next, [id], { [id]: sourceFor(id) });
}

/** Leo fills every open section, never touching one the site already filled. */
export function buildWithLeo(profile: SiteProfileD, note: string): SiteProfileD {
  const open = D_FILLABLE.filter((id) => !profile.removedSections.includes(id) && !sectionFilled(profile, id));
  let next = open.reduce<SiteProfileD>((current, id) => ({ ...current, ...draftContent(id) }), profile);
  const sources: Partial<Record<DSection, DLeoSource>> = Object.fromEntries(open.map((id) => [id, sourceFor(id)]));
  const noted = applyNote(next, note, open);
  next = noted.profile;
  noted.sections.forEach((id) => {
    sources[id] = 'note';
  });
  return withPending(next, open, sources);
}

/** How many sections `buildWithLeo` would draft. */
export function openFillable(profile: SiteProfileD) {
  return D_FILLABLE.filter((id) => !profile.removedSections.includes(id) && !sectionFilled(profile, id));
}

function list(text: string) {
  return text
    .split(/[,;]|\band\b/)
    .map((item) => item.trim().replace(/\.$/, ''))
    .filter(Boolean);
}

function unique(items: string[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function weeksIn(text: string) {
  return text.match(/(\d+)\s*(?:to|-|–)\s*(\d+)\s*weeks?/i);
}

function capacityIn(text: string) {
  return text.match(/up to\s+(\d+)\s+([a-z ]*?)students?/i);
}

/**
 * Reads the composer note. Lines starting with a section label set that section.
 * Other text only adds disciplines, rotation length, and capacity.
 */
export function applyNote(profile: SiteProfileD, note: string, open: DSection[]): { profile: SiteProfileD; sections: DSection[] } {
  const touched = new Set<DSection>();
  let next = profile;
  const loose: string[] = [];
  const year = String(new Date().getFullYear());

  note
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => {
      const match = line.match(/^([A-Za-z ]+):\s*(.*)$/);
      const section = match ? NOTE_SECTIONS.find((id) => NOTE_LABEL[id]?.toLowerCase() === match[1].trim().toLowerCase()) : undefined;
      if (!match || !section || !open.includes(section)) {
        loose.push(line);
        return;
      }
      const body = match[2].trim();
      if (!body) return;
      if (section === 'capabilities') {
        const items = list(body);
        const disciplines = items.filter((item) => DISCIPLINES.some((name) => name.toLowerCase() === item.toLowerCase()));
        const specialties = items.filter((item) => !disciplines.includes(item));
        next = {
          ...next,
          capabilities: {
            ...next.capabilities,
            disciplines: disciplines.length ? unique(disciplines) : next.capabilities.disciplines,
            specialties: specialties.length ? unique(specialties) : next.capabilities.specialties,
          },
        };
      } else if (section === 'placement') {
        const weeks = weeksIn(body);
        const capacity = capacityIn(body);
        next = {
          ...next,
          placement: {
            ...next.placement,
            rotationLength: weeks ? `Rotations run ${weeks[1]} to ${weeks[2]} weeks.` : next.placement.rotationLength,
            capacity: capacity ? `Up to ${capacity[1]} ${capacity[2].trim() ? `${capacity[2].trim()} ` : ''}students each term.` : next.placement.capacity,
            scheduling: weeks || capacity ? next.placement.scheduling : body,
          },
        };
      } else if (section === 'population') {
        next = { ...next, population: { ...next.population, summary: body } };
      } else if (section === 'achievements') {
        next = {
          ...next,
          achievements: list(body).map((title, index) => ({ id: `note-${index}-${title.toLowerCase().replace(/\W+/g, '-')}`, group: 'Awards', title, source: 'Your note', year })),
        };
      } else if (section === 'resources') {
        next = {
          ...next,
          resources: list(body).map((name, index) => ({ id: `note-res-${index}`, name, description: '', fileName: '' })),
        };
      }
      touched.add(section);
    });

  const free = loose.join(' ');
  if (free) {
    const found = DISCIPLINES.filter((name) => new RegExp(`\\b${name}\\b`, 'i').test(free));
    if (found.length && open.includes('capabilities')) {
      next = { ...next, capabilities: { ...next.capabilities, disciplines: unique([...next.capabilities.disciplines, ...found]) } };
      touched.add('capabilities');
    }
    const weeks = weeksIn(free);
    const capacity = capacityIn(free);
    if ((weeks || capacity) && open.includes('placement')) {
      next = {
        ...next,
        placement: {
          ...next.placement,
          rotationLength: weeks ? `Rotations run ${weeks[1]} to ${weeks[2]} weeks.` : next.placement.rotationLength,
          capacity: capacity ? `Up to ${capacity[1]} ${capacity[2].trim() ? `${capacity[2].trim()} ` : ''}students each term.` : next.placement.capacity,
        },
      };
      touched.add('placement');
    }
  }

  return { profile: next, sections: [...touched] };
}

export function leoSourceLabel(source: DLeoSource | undefined) {
  if (source === 'records') return 'from Exxat records';
  if (source === 'note') return 'from your note';
  return 'from your website';
}
