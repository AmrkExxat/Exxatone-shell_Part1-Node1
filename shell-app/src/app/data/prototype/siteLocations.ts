/**
 * Headquarters is not stored on a location in production.
 * Marking one location as headquarters is a later profile improvement.
 */

export type SiteUnit = { id: string; name: string };

export type SiteDepartment = { id: string; name: string; units: SiteUnit[] };

export type SiteLocationNode = {
  id: string;
  name: string;
  address: string;
  active: boolean;
  departments: SiteDepartment[];
};

const DEPARTMENTS = ['Nursing', 'Emergency', 'Surgery', 'Rehabilitation', 'Outpatient', 'Pediatrics'];
const UNITS = ['Day shift', 'Night shift', 'Step-down', 'Clinic A'];
const PLACES = ['Baltimore', 'Towson', 'Columbia', 'Annapolis', 'Silver Spring', 'Frederick', 'Bethesda', 'Rockville'];
const STREETS = ['Pratt Street', 'Orleans Street', 'Charles Street', 'Howard Street', 'Light Street', 'Calvert Street', 'Broadway', 'Eastern Avenue'];
const KINDS = ['Hospital', 'Clinic', 'Surgery Center', 'Community Hospital', 'Outpatient Center', 'Health Center'];

function departmentsFor(seed: number, locationId: string): SiteDepartment[] {
  if (seed > 3 && seed % 7 !== 0) return [];
  const count = 1 + (seed % 3);
  return Array.from({ length: count }, (_, index) => {
    const id = `${locationId}-d${index}`;
    const units =
      seed % 2 === 0
        ? UNITS.slice(0, 1 + (index % 3)).map((name, unitIndex) => ({ id: `${id}-u${unitIndex}`, name }))
        : [];
    return { id, name: DEPARTMENTS[(seed + index) % DEPARTMENTS.length], units };
  });
}

function generated(count: number): SiteLocationNode[] {
  return Array.from({ length: count }, (_, index) => {
    const id = `loc-${String(index + 1).padStart(4, '0')}`;
    const place = PLACES[index % PLACES.length];
    const street = STREETS[index % STREETS.length];
    const number = 100 + ((index * 17) % 8900);
    return {
      id,
      name: `${place} ${KINDS[index % KINDS.length]} ${index + 1}`,
      address: `${number} ${street}, ${place}, MD`,
      active: index % 11 !== 0,
      departments: departmentsFor(index + 4, id),
    };
  });
}

const SEED: SiteLocationNode[] = [
  {
    id: 'loc-bedlam',
    name: 'Bedlam Hospital',
    address: '700 West Pratt Street, Baltimore, MD 21201',
    active: true,
    departments: departmentsFor(0, 'loc-bedlam'),
  },
  {
    id: 'loc-pratt',
    name: 'Pratt Street Clinic',
    address: '200 West Pratt Street, Baltimore, MD 21201',
    active: true,
    departments: departmentsFor(1, 'loc-pratt'),
  },
  {
    id: 'loc-green-spring',
    name: 'Green Spring Surgery Center',
    address: '2700 Quarry Lake Drive, Baltimore, MD 21209',
    active: true,
    departments: departmentsFor(2, 'loc-green-spring'),
  },
  {
    id: 'loc-patapsco',
    name: 'Patapsco Community Hospital',
    address: '4660 Wilkens Avenue, Baltimore, MD 21229',
    active: false,
    departments: departmentsFor(3, 'loc-patapsco'),
  },
];

export const SITE_LOCATIONS: SiteLocationNode[] = [...SEED, ...generated(956)];

export function locationSubtreeIds(location: SiteLocationNode) {
  return [location.id, ...location.departments.flatMap((department) => [department.id, ...department.units.map((unit) => unit.id)])];
}

export function departmentSubtreeIds(department: SiteDepartment) {
  return [department.id, ...department.units.map((unit) => unit.id)];
}

export type CheckState = 'all' | 'some' | 'none';

export function checkState(selected: Set<string>, ids: string[]): CheckState {
  const count = ids.filter((id) => selected.has(id)).length;
  if (count === 0) return 'none';
  if (count === ids.length) return 'all';
  return 'some';
}

export function locationCounts(location: SiteLocationNode) {
  return {
    departments: location.departments.length,
    units: location.departments.reduce((total, department) => total + department.units.length, 0),
  };
}

export function locationCountHint(location: SiteLocationNode) {
  const { departments, units } = locationCounts(location);
  const departmentLabel = departments === 1 ? '1 department' : `${departments} departments`;
  const unitLabel = units === 1 ? '1 unit' : `${units} units`;
  return `${departmentLabel} · ${unitLabel}`;
}

export function activeSiteLocations() {
  return SITE_LOCATIONS.filter((location) => location.active);
}

export function locationsOnProfile(selectedIds: string[]) {
  const selected = new Set(selectedIds);
  return SITE_LOCATIONS.filter((location) => locationSubtreeIds(location).some((id) => selected.has(id)));
}

export function findLocation(id: string) {
  return SITE_LOCATIONS.find((location) => location.id === id);
}
