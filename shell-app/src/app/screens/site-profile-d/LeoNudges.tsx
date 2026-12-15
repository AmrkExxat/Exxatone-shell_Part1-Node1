import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useParams } from 'react-router';
import { toast } from 'sonner';
import leoMark from '../../../assets/site-configuration/leo-union.png';
import { useSiteProfileD } from '../../data/SiteProfileDContext';
import { ACHIEVEMENTS_A } from '../../data/prototype/leoBuilder';
import { SITE_LOCATIONS } from '../../data/prototype/siteLocations';
import { overviewText } from '../../data/prototype/siteProfile';
import { D_SECTION_LABEL, type DSection, type SiteProfileD } from '../../data/prototype/siteProfileD';
import { visibleStaff } from '../../data/prototype/siteStaff';
import { specialtySuggestions } from './LeoAssist';

type NudgeAction = 'edit' | 'flag-staff' | 'add-specialties' | 'add-accreditations';

type Nudge = {
  id: string;
  text: string;
  actionLabel: string;
  action: NudgeAction;
  specialties?: string[];
};

function words(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function firstEmptyPlacement(profile: SiteProfileD) {
  const labels: [keyof SiteProfileD['placement'], string][] = [
    ['onboarding', 'onboarding requirements'],
    ['rotationLength', 'rotation length'],
    ['capacity', 'capacity'],
    ['scheduling', 'how scheduling works'],
  ];
  return labels.find(([key]) => !profile.placement[key].trim())?.[1];
}

export function nudgeFor(profile: SiteProfileD, section: DSection): Nudge | null {
  const dismissed = new Set(profile.dismissedNudges);
  const rules = rulesFor(profile, section);
  return rules.find((rule) => !dismissed.has(rule.id)) ?? null;
}

function rulesFor(profile: SiteProfileD, section: DSection): Nudge[] {
  if (section === 'about') {
    return [
      words(overviewText(profile.aboutHtml)) < 80
        ? { id: 'about-length', text: 'Profiles with 80+ words in About us get more school requests.', actionLabel: 'Write with Leo', action: 'edit' }
        : null,
      { id: 'about-tip', text: 'Mention teaching affiliations so schools recognise the programme.', actionLabel: 'Edit About us', action: 'edit' },
    ].filter((rule): rule is Nudge => Boolean(rule));
  }
  if (section === 'population') {
    const points = profile.population.points.filter((point) => point.trim()).length;
    return [
      points < 3 ? { id: 'population-points', text: 'Add at least three patient groups so schools can match students.', actionLabel: 'Edit', action: 'edit' } : null,
      { id: 'population-tip', text: 'Add yearly patient volume so schools can judge the pace of a placement.', actionLabel: 'Edit', action: 'edit' },
    ].filter((rule): rule is Nudge => Boolean(rule));
  }
  if (section === 'locations') {
    const bare = SITE_LOCATIONS.filter((location) => location.active && location.departments.length === 0).length;
    return [
      bare > 0
        ? { id: 'locations-departments', text: `${bare} locations have no departments yet. Students search by department.`, actionLabel: 'Review locations', action: 'edit' }
        : null,
      { id: 'locations-tip', text: 'Review locations before a school asks which unit a student will join.', actionLabel: 'Review', action: 'edit' },
    ].filter((rule): rule is Nudge => Boolean(rule));
  }
  if (section === 'contacts') {
    const count = profile.contacts.filter((contact) => contact.included && contact.name.trim()).length;
    return [
      count < 2 ? { id: 'contacts-second', text: 'Add a second contact so schools always reach someone.', actionLabel: 'Edit', action: 'edit' } : null,
      { id: 'contacts-tip', text: 'Add phone numbers so schools are not limited to email.', actionLabel: 'Edit', action: 'edit' },
    ].filter((rule): rule is Nudge => Boolean(rule));
  }
  if (section === 'capabilities') {
    const have = new Set(profile.capabilities.specialties.map((item) => item.toLowerCase()));
    const missing = specialtySuggestions().filter((item) => !have.has(item.name.toLowerCase()));
    const names = missing.slice(0, 3).map((item) => item.name);
    return [
      missing.length
        ? {
            id: 'capabilities-found',
            text: `Leo found ${missing.length} ${missing.length === 1 ? 'specialty' : 'specialties'} in your departments: ${names.join(', ')}.`,
            actionLabel: 'Add them',
            action: 'add-specialties',
            specialties: missing.map((item) => item.name),
          }
        : null,
      { id: 'capabilities-tip', text: 'List the disciplines you can host, not only the specialties.', actionLabel: 'Edit', action: 'edit' },
    ].filter((rule): rule is Nudge => Boolean(rule));
  }
  if (section === 'placement') {
    const missing = firstEmptyPlacement(profile);
    return [
      missing ? { id: 'placement-field', text: `Add ${missing} so schools can plan.`, actionLabel: 'Edit', action: 'edit' } : null,
      { id: 'placement-tip', text: 'Add a typical weekly schedule so students know the hours.', actionLabel: 'Edit', action: 'edit' },
    ].filter((rule): rule is Nudge => Boolean(rule));
  }
  if (section === 'staff') {
    const unassigned = visibleStaff(profile.staffHidden).filter((member) => member.teams.length === 0).length;
    return [
      !profile.flags.staff && profile.showVisibilitySettings
        ? { id: 'staff-public', text: 'Staff are visible to Exxat members only. Show them on your public link?', actionLabel: 'Show publicly', action: 'flag-staff' }
        : null,
      unassigned
        ? { id: 'staff-teams', text: `${unassigned} staff have no team. Assign teams so schools find the right person.`, actionLabel: 'Manage staff', action: 'edit' }
        : null,
      { id: 'staff-tip', text: 'Keep titles current so schools know who precepts.', actionLabel: 'Manage staff', action: 'edit' },
    ].filter((rule): rule is Nudge => Boolean(rule));
  }
  if (section === 'opportunities') {
    const closing = profile.opportunities.filter((item) => item.status === 'closing').length;
    const jobs = profile.opportunities.some((item) => item.type === 'job');
    return [
      closing ? { id: 'opportunities-closing', text: `${closing} ${closing === 1 ? 'opportunity closes' : 'opportunities close'} soon. Check dates and seats.`, actionLabel: 'Edit', action: 'edit' } : null,
      !jobs ? { id: 'opportunities-jobs', text: 'Add a job post to reach graduating students.', actionLabel: 'Edit', action: 'edit' } : null,
      { id: 'opportunities-tip', text: 'Close filled seats so schools do not request them.', actionLabel: 'Edit', action: 'edit' },
    ].filter((rule): rule is Nudge => Boolean(rule));
  }
  if (section === 'achievements') {
    return [
      profile.achievements.length === 0
        ? { id: 'achievements-found', text: 'Leo found 2 public accreditations: Joint Commission accredited, Magnet recognition.', actionLabel: 'Add them', action: 'add-accreditations' }
        : null,
      { id: 'achievements-tip', text: 'Add the year for each award so the list stays trustworthy.', actionLabel: 'Edit', action: 'edit' },
    ].filter((rule): rule is Nudge => Boolean(rule));
  }
  return [
    profile.resources.length < 3 ? { id: 'resources-parking', text: 'Schools often ask for a parking map. Add one to Site resources.', actionLabel: 'Edit', action: 'edit' } : null,
    { id: 'resources-tip', text: 'Add the documents a school must return before day one.', actionLabel: 'Edit', action: 'edit' },
  ].filter((rule): rule is Nudge => Boolean(rule));
}

export function LeoNudge({ profile, section, onEdit }: { profile: SiteProfileD; section: DSection; onEdit: () => void }) {
  const reduce = useReducedMotion();
  const { siteId = '' } = useParams<{ siteId: string }>();
  const api = useSiteProfileD();
  const nudge = nudgeFor(profile, section);
  if (!nudge) return null;

  function dismiss() {
    if (!nudge) return;
    api.update(siteId, (current) => ({ ...current, dismissedNudges: [...current.dismissedNudges, nudge.id] }));
  }

  function run() {
    if (!nudge) return;
    if (nudge.action === 'edit') {
      onEdit();
      return;
    }
    const previous = profile;
    if (nudge.action === 'flag-staff') {
      api.update(siteId, (current) => ({ ...current, flags: { ...current.flags, staff: true } }));
      toast.success('Staff will show on the public link', {
        duration: 8000,
        action: { label: 'Undo', onClick: () => api.update(siteId, () => previous) },
      });
      return;
    }
    if (nudge.action === 'add-specialties') {
      const adding = nudge.specialties ?? [];
      api.update(siteId, (current) => ({
        ...current,
        capabilities: { ...current.capabilities, specialties: [...current.capabilities.specialties, ...adding.filter((name) => !current.capabilities.specialties.includes(name))] },
      }));
      toast.success('Specialties added', { duration: 8000, action: { label: 'Undo', onClick: () => api.update(siteId, () => previous) } });
      return;
    }
    api.update(siteId, (current) => ({ ...current, achievements: [...current.achievements, ...ACHIEVEMENTS_A] }));
    toast.success('Accreditations added', { duration: 8000, action: { label: 'Undo', onClick: () => api.update(siteId, () => previous) } });
  }

  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={nudge.id}
        role="note"
        aria-label="Leo suggestion"
        initial={reduce ? false : { opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
        className="overflow-hidden"
      >
        <div className="flex items-center gap-2 border-t border-[#f6d3e4] bg-gradient-to-r from-[#fdf2f8] to-[#f6f0ff] px-6 py-2.5">
          <img src={leoMark} alt="" className="size-4 shrink-0" aria-hidden />
          <p className="min-w-0 flex-1 text-[13px] leading-5 text-[#6b4a5c]">{nudge.text}</p>
          <button type="button" onClick={run} className="shrink-0 text-[13px] font-semibold text-[#b0186a] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b0186a]">
            {nudge.actionLabel}
          </button>
          <button
            type="button"
            aria-label={`Dismiss Leo suggestion for ${D_SECTION_LABEL[section]}`}
            onClick={dismiss}
            className="grid size-7 shrink-0 place-items-center rounded-[6px] text-[#b0186a] hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b0186a]"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
