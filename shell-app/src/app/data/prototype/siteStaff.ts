export type SiteStaffMember = {
  id: string;
  name: string;
  title: string;
  /** Empty means the person is on every team. */
  teams: string[];
};

export const STAFF_TEAMS = [
  'Job Shadowing',
  'Visiting Medical Students',
  'Allied Health Education',
  'Nursing Education',
  'Rehabilitation Services',
  'Emergency Department',
] as const;

const FIRST = ['Adam', 'Amanda', 'Amber', 'Ashley', 'Aubrey', 'Beth', 'Bevin', 'Brandi', 'Brianna', 'Brittany', 'Caleb', 'Camille'];
const LAST = ['Baker', 'Coakley', 'Gunn', 'Jones', 'Lyon', 'Mease', 'Morris', 'Nguyen', 'Patel', 'Shepard', 'Ukatish', 'Walsh'];
const TITLES = ['Staff', 'Preceptor', 'Clinical Nurse Educator', 'Clinical Coordinator', 'EMR Specialist', 'Physical Therapist', 'Charge Nurse', 'Unit Manager'];

const AVATAR_TONES = ['bg-[#1e40af]', 'bg-[#0f766e]', 'bg-[#6d28d9]', 'bg-[#9f1239]', 'bg-[#166534]', 'bg-[#9a3412]', 'bg-[#1e3a8a]', 'bg-[#a21caf]'];

function hash(value: string) {
  let total = 0;
  for (const char of value) total = (total * 33 + char.charCodeAt(0)) >>> 0;
  return total;
}

function teamsFor(name: string) {
  const code = hash(name);
  if (code % 3 === 0) return [];
  const first = STAFF_TEAMS[code % STAFF_TEAMS.length];
  const second = STAFF_TEAMS[(code >> 3) % STAFF_TEAMS.length];
  return first === second ? [first] : [first, second].sort();
}

const generated: SiteStaffMember[] = FIRST.flatMap((first) => LAST.map((last) => `${first} ${last}`))
  .slice(0, 71)
  .map((name) => ({
    id: `staff-${name.toLowerCase().replace(/[^a-z]+/g, '-')}`,
    name,
    title: TITLES[hash(name) % TITLES.length],
    teams: teamsFor(name),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const SITE_STAFF: SiteStaffMember[] = generated;

export function staffInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase();
}

export function avatarTone(id: string) {
  return AVATAR_TONES[hash(id) % AVATAR_TONES.length];
}

export function visibleStaff(hiddenIds: string[]) {
  const hidden = new Set(hiddenIds);
  return SITE_STAFF.filter((member) => !hidden.has(member.id));
}
