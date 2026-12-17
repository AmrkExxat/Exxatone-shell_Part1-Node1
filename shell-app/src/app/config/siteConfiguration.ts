import { selectedEdition, siteProfileBase } from '../data/siteProfileEdition';

/** Site Configuration — secondary nav IA (prod reference) + mock Bedlam site profile. */

export type SiteConfigNavLeaf = {
  id: string;
  label: string;
  /** Path segment under `/site/:siteId/site-configuration/` */
  segment: string;
  /** Direct destination outside the Site Configuration sidebar layout. */
  externalPath?: (siteId: string) => string;
};

export type SiteConfigNavSection = {
  id: string;
  label: string;
  children?: SiteConfigNavLeaf[];
};

export const SITE_CONFIG_NAV_SECTIONS: SiteConfigNavSection[] = [
  {
    id: 'site-details',
    label: 'Site Details',
    children: [
      {
        id: 'site-profile',
        label: 'Site Profile',
        segment: 'site-details/profile-details',
        externalPath: (siteId) => `${siteProfileBase(siteId, selectedEdition())}?from=config`,
      },
      { id: 'designations', label: 'Designations', segment: 'site-details/designations' },
      { id: 'location-grouping', label: 'Location Grouping', segment: 'site-details/location-grouping' },
      {
        id: 'schedule-clearance',
        label: 'Schedule Clearance',
        segment: 'site-details/schedule-clearance',
      },
    ],
  },
  {
    id: 'availability-details',
    label: 'Availability Details',
    children: [
      {
        id: 'discipline-specialization',
        label: 'Discipline & Specialization',
        segment: 'availability-details/discipline-specialization',
      },
      { id: 'program-type', label: 'Program Type', segment: 'availability-details/program-type' },
      { id: 'schedule-details', label: 'Schedule Details', segment: 'availability-details/schedule-details' },
      { id: 'shifts', label: 'Shifts', segment: 'availability-details/shifts' },
    ],
  },
  {
    id: 'program-partners',
    label: 'Program Partners',
    children: [{ id: 'category', label: 'Category', segment: 'program-partners/category' }],
  },
  {
    id: 'configure-activities',
    label: 'Configure Activities/Requirements',
    children: [
      {
        id: 'onboarding-requirements',
        label: 'Onboarding Requirements',
        segment: 'configure-activities/onboarding-requirements',
      },
      {
        id: 'ongoing-activities',
        label: 'Ongoing Activities',
        segment: 'configure-activities/ongoing-activities',
      },
      {
        id: 'offboarding-activities',
        label: 'Offboarding Activities',
        segment: 'configure-activities/offboarding-activities',
      },
    ],
  },
];

export const SITE_CONFIG_DEFAULT_SEGMENT = 'site-details/designations';

export function siteConfigPath(siteId: string, segment: string) {
  return `/site/${siteId}/site-configuration/${segment}`;
}
