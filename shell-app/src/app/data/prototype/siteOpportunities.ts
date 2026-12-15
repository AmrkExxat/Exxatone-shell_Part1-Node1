export type DOpportunityType = 'availability' | 'observership' | 'job';

export type DOpportunityStatus = 'open' | 'closing' | 'full';

export type DOpportunity = {
  id: string;
  type: DOpportunityType;
  title: string;
  location: string;
  disciplines: string[];
  when: string;
  duration: string;
  seatsOpen?: number;
  seatsTotal?: number;
  format?: 'Individual' | 'Group';
  employment?: 'Full-time' | 'Part-time' | 'PRN';
  status: DOpportunityStatus;
};

export const OPPORTUNITY_TYPES: DOpportunityType[] = ['availability', 'observership', 'job'];

export const OPPORTUNITY_TYPE_LABEL: Record<DOpportunityType, string> = {
  availability: 'Availability',
  observership: 'Observership',
  job: 'Job',
};

export const OPPORTUNITY_TYPE_PLURAL: Record<DOpportunityType, string> = {
  availability: 'Availabilities',
  observership: 'Observerships',
  job: 'Jobs',
};

export const OPPORTUNITY_DISCIPLINES = ['Nursing', 'Physical Therapy', 'Occupational Therapy', 'Medicine'];

export const OPPORTUNITY_SEED: DOpportunity[] = [
  {
    id: 'opp-medsurg',
    type: 'availability',
    title: 'Med-Surg spring cohort',
    location: 'Bedlam Hospital',
    disciplines: ['Nursing'],
    when: 'Jan 11 – Mar 6, 2027',
    duration: '8 weeks',
    seatsOpen: 4,
    seatsTotal: 8,
    format: 'Group',
    status: 'open',
  },
  {
    id: 'opp-ed-precept',
    type: 'availability',
    title: 'Emergency department preceptorship',
    location: 'Bedlam Hospital',
    disciplines: ['Nursing'],
    when: 'Feb 2 – Mar 27, 2027',
    duration: '8 weeks',
    seatsOpen: 2,
    seatsTotal: 3,
    format: 'Individual',
    status: 'closing',
  },
  {
    id: 'opp-pt',
    type: 'availability',
    title: 'Outpatient physical therapy rotation',
    location: 'Pratt Street Clinic',
    disciplines: ['Physical Therapy'],
    when: 'Mar 1 – May 21, 2027',
    duration: '12 weeks',
    seatsOpen: 0,
    seatsTotal: 2,
    format: 'Individual',
    status: 'full',
  },
  {
    id: 'opp-rehab',
    type: 'availability',
    title: 'Inpatient rehabilitation block',
    location: 'Green Spring Surgery Center',
    disciplines: ['Physical Therapy', 'Occupational Therapy'],
    when: 'Apr 5 – May 28, 2027',
    duration: '8 weeks',
    seatsOpen: 3,
    seatsTotal: 4,
    format: 'Group',
    status: 'open',
  },
  {
    id: 'opp-clinic',
    type: 'availability',
    title: 'Community clinic nursing block',
    location: 'Pratt Street Clinic',
    disciplines: ['Nursing'],
    when: 'May 10 – Jun 18, 2027',
    duration: '6 weeks',
    seatsOpen: 5,
    seatsTotal: 6,
    format: 'Group',
    status: 'open',
  },
  {
    id: 'opp-ot',
    type: 'availability',
    title: 'Acute occupational therapy placement',
    location: 'Patapsco Community Hospital',
    disciplines: ['Occupational Therapy'],
    when: 'Jun 7 – Jul 30, 2027',
    duration: '8 weeks',
    seatsOpen: 1,
    seatsTotal: 2,
    format: 'Individual',
    status: 'open',
  },
  {
    id: 'opp-cards',
    type: 'observership',
    title: 'Cardiology visiting medical student',
    location: 'Bedlam Hospital',
    disciplines: ['Medicine'],
    when: 'Feb 2027',
    duration: '4 weeks',
    seatsOpen: 2,
    seatsTotal: 2,
    status: 'open',
  },
  {
    id: 'opp-shadow',
    type: 'observership',
    title: 'Emergency department job-shadowing day',
    location: 'Bedlam Hospital',
    disciplines: ['Nursing'],
    when: 'Rolling, spring 2027',
    duration: '1 day',
    seatsOpen: 6,
    seatsTotal: 8,
    status: 'open',
  },
  {
    id: 'opp-surgery',
    type: 'observership',
    title: 'Surgery pre-health observation',
    location: 'Green Spring Surgery Center',
    disciplines: ['Medicine'],
    when: 'Mar 2027',
    duration: '2 weeks',
    seatsOpen: 1,
    seatsTotal: 3,
    status: 'closing',
  },
  {
    id: 'opp-residency',
    type: 'job',
    title: 'New graduate RN residency',
    location: 'Bedlam Hospital',
    disciplines: ['Nursing'],
    when: 'Starts Jul 2027',
    duration: '12 months',
    employment: 'Full-time',
    status: 'open',
  },
  {
    id: 'opp-pt-job',
    type: 'job',
    title: 'Staff physical therapist, outpatient',
    location: 'Pratt Street Clinic',
    disciplines: ['Physical Therapy'],
    when: 'Open until filled',
    duration: 'Ongoing',
    employment: 'Full-time',
    status: 'closing',
  },
  {
    id: 'opp-educator',
    type: 'job',
    title: 'Clinical nurse educator',
    location: 'Bedlam Hospital',
    disciplines: ['Nursing'],
    when: 'Open until filled',
    duration: 'Ongoing',
    employment: 'Part-time',
    status: 'open',
  },
];

export function opportunityStatusLabel(item: DOpportunity) {
  if (item.status === 'open') return 'Open';
  if (item.status === 'closing') return 'Closing soon';
  return item.type === 'job' ? 'Filled' : 'Full';
}

export function blankOpportunity(type: DOpportunityType, location: string): DOpportunity {
  return {
    id: `opp-${Date.now()}`,
    type,
    title: '',
    location,
    disciplines: [],
    when: '',
    duration: '',
    seatsOpen: type === 'job' ? undefined : 1,
    seatsTotal: type === 'job' ? undefined : 1,
    format: type === 'availability' ? 'Individual' : undefined,
    employment: type === 'job' ? 'Full-time' : undefined,
    status: 'open',
  };
}
