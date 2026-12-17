import { Check, Circle, Download, Loader2, Plus, RotateCcw, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { LeoMark, leoBadge } from './ProfileStatus';
import { useSiteProfileD } from '../../data/SiteProfileDContext';
import { buildWithLeo, draftSection, leoSourceLabel, openFillable } from '../../data/prototype/leoBuilder';
import { OPPORTUNITY_SEED } from '../../data/prototype/siteOpportunities';
import {
  activeSections,
  D_FILLABLE,
  D_SECTION_LABEL,
  emptyActiveSections,
  emptySectionContent,
  keepSection,
  NETWORK_SCHOOL_COUNT,
  sectionDone,
  type DLeoSource,
  type DSection,
  type SiteProfileD,
} from '../../data/prototype/siteProfileD';

const UNDO_MS = 8000;

function withoutPending(profile: SiteProfileD, ids: DSection[]): SiteProfileD {
  const leoSource = { ...profile.leoSource };
  ids.forEach((id) => delete leoSource[id]);
  return { ...profile, leoPending: profile.leoPending.filter((id) => !ids.includes(id)), leoSource };
}

function sectionsWord(count: number) {
  return `${count} ${count === 1 ? 'section' : 'sections'}`;
}

/** Keep, remove, draft, restore, and import actions for Leo drafts on the edit page. */
export function useLeoReview() {
  const { siteId = '' } = useParams<{ siteId: string }>();
  const api = useSiteProfileD();

  function undoable(message: string, recipe: (profile: SiteProfileD) => SiteProfileD, description?: string) {
    const previous = api.profileFor(siteId).draft;
    api.update(siteId, recipe);
    toast.success(message, { duration: UNDO_MS, description, action: { label: 'Undo', onClick: () => api.update(siteId, () => previous) } });
  }

  return {
    keep(id: DSection) {
      api.update(siteId, (profile) => keepSection(profile, id));
      toast.success(`${D_SECTION_LABEL[id]} kept`);
    },
    remove(id: DSection) {
      undoable(
        `${D_SECTION_LABEL[id]} removed`,
        (profile) => ({
          ...withoutPending(profile, [id]),
          ...emptySectionContent(id),
          removedSections: profile.removedSections.includes(id) ? profile.removedSections : [...profile.removedSections, id],
        }),
        'Re-add it anytime from + Add a section.',
      );
    },
    keepAll() {
      const pending = activeSections(api.profileFor(siteId).draft).filter((id) => api.profileFor(siteId).draft.leoPending.includes(id));
      api.update(siteId, (profile) => withoutPending(profile, pending));
      toast.success(`Kept ${sectionsWord(pending.length)}`);
    },
    removeAll() {
      const pending = activeSections(api.profileFor(siteId).draft).filter((id) => api.profileFor(siteId).draft.leoPending.includes(id));
      undoable(`Cleared ${sectionsWord(pending.length)} drafted by Leo`, (profile) =>
        pending.reduce<SiteProfileD>((current, id) => ({ ...current, ...emptySectionContent(id) }), withoutPending(profile, pending)),
      );
    },
    draft(id: DSection) {
      api.update(siteId, (profile) => draftSection(profile, id));
      toast.success(`Leo drafted ${D_SECTION_LABEL[id]}`, { description: 'Keep or remove it below.' });
    },
    draftRemaining() {
      const count = openFillable(api.profileFor(siteId).draft).length;
      if (!count) return 0;
      api.update(siteId, (profile) => buildWithLeo(profile, ''));
      toast.success(`Leo drafted ${sectionsWord(count)}`, { description: 'Scroll the profile and review each section.' });
      return count;
    },
    restore(id: DSection, withLeo: boolean) {
      api.update(siteId, (profile) => {
        const restored = { ...profile, removedSections: profile.removedSections.filter((item) => item !== id) };
        return withLeo ? draftSection(restored, id) : { ...withoutPending(restored, [id]), ...emptySectionContent(id) };
      });
      toast.success(withLeo ? `Restored ${D_SECTION_LABEL[id]} with a Leo draft` : `${D_SECTION_LABEL[id]} added back`);
    },
    importOpportunities() {
      undoable(`Imported ${OPPORTUNITY_SEED.length} opportunities from Exxat`, (profile) => ({
        ...keepSection(profile, 'opportunities'),
        opportunities: OPPORTUNITY_SEED.map((item) => ({ ...item, disciplines: [...item.disciplines] })),
      }));
    },
  };
}

const DRAFT_PAUSE_MS = 1100;

export function LeoReviewBanner({ profile, onOpenAddSection }: { profile: SiteProfileD; onOpenAddSection?: () => void }) {
  const reduce = useReducedMotion();
  const review = useLeoReview();
  const [params, setParams] = useSearchParams();
  const [drafting, setDrafting] = useState(false);
  const started = useRef(false);
  const active = activeSections(profile);
  const pending = active.filter((id) => profile.leoPending.includes(id));
  const count = pending.length;
  const empty = emptyActiveSections(profile);
  const emptyCount = empty.length;
  const removedCount = profile.removedSections.length;
  const keptFillableCount = D_FILLABLE.filter((id) => !profile.removedSections.includes(id) && sectionDone(profile, id)).length;

  function draftRemaining() {
    if (drafting) return;
    if (params.get('draftRemaining') === '1') {
      const next = new URLSearchParams(params);
      next.delete('draftRemaining');
      setParams(next, { replace: true });
    }
    setDrafting(true);
    window.setTimeout(() => {
      review.draftRemaining();
      setDrafting(false);
    }, reduce ? 300 : DRAFT_PAUSE_MS);
  }

  useEffect(() => {
    if (params.get('draftRemaining') !== '1' || started.current || count > 0 || emptyCount === 0) return;
    started.current = true;
    draftRemaining();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, count, emptyCount]);

  if (count === 0 && emptyCount === 0) return null;

  if (count === 0) {
    const names = empty.slice(0, 3).map((id) => D_SECTION_LABEL[id]);
    const rest = emptyCount - names.length;
    return (
      <motion.section
        aria-label="Open profile sections"
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="rounded-[24px] border border-[color-mix(in_srgb,var(--leo-brand)_16%,white)] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--leo-brand)_7%,white)_0%,color-mix(in_srgb,var(--leo-blob-1)_16%,white)_60%,var(--leo-background)_100%)] px-6 py-4"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex min-w-0 max-w-lg items-start gap-4">
            <span className={`mt-0.5 size-9 ${leoBadge}`}>
              <LeoMark className="size-6" />
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold leading-6 text-[#101828]">
                {sectionsWord(emptyCount)} still open
                {names.length ? `: ${names.join(', ')}` : ''}
                {rest > 0 ? `, +${rest} more` : ''}
              </p>
              <p className="mt-0.5 text-[13px] leading-5 text-[color-mix(in_srgb,var(--leo-brand)_38%,#3f3f46)]">
                Leo can draft {emptyCount === 1 ? 'it' : 'them'} in one click. Review each draft to keep it, or add it yourself, so {NETWORK_SCHOOL_COUNT} partner schools see a complete profile.
              </p>
              {removedCount > 0 && onOpenAddSection ? (
                <div className="mt-2">
                  <RestorePill count={removedCount} onClick={onOpenAddSection} />
                </div>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            disabled={drafting}
            aria-busy={drafting}
            onClick={draftRemaining}
            className="ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] bg-leo-cta px-4 text-[13px] font-semibold text-leo-cta-foreground hover:bg-[var(--leo-cta-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)] focus-visible:ring-offset-2 disabled:cursor-progress"
          >
            {drafting ? <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden /> : <LeoMark className="size-5" />}
            {drafting ? 'Drafting sections…' : 'Draft remaining with Leo'}
          </button>
        </div>
      </motion.section>
    );
  }

  const partial = keptFillableCount > 0 || removedCount > 0 || emptyCount > 0;
  const bySource = pending.reduce<Record<DLeoSource, number>>(
    (totals, id) => {
      totals[profile.leoSource[id] ?? 'website'] += 1;
      return totals;
    },
    { website: 0, records: 0, note: 0 },
  );
  const chips = (Object.keys(bySource) as DLeoSource[]).filter((source) => bySource[source] > 0);

  return (
    <motion.section
      aria-label="Leo drafts to review"
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="rounded-[24px] border border-[color-mix(in_srgb,var(--leo-brand)_16%,white)] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--leo-brand)_7%,white)_0%,color-mix(in_srgb,var(--leo-blob-1)_16%,white)_60%,var(--leo-background)_100%)] px-6 py-4"
    >
      <div className="flex flex-wrap items-start gap-4">
        <span className={`mt-0.5 size-9 ${leoBadge}`}>
          <LeoMark className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold leading-6 text-[#101828]">
            {partial
              ? `${count} ${count === 1 ? 'Leo draft' : 'Leo drafts'} left to review`
              : `Leo drafted ${sectionsWord(count)} from your website and Exxat records.`}
          </p>
          <p className="text-[13px] leading-5 text-[color-mix(in_srgb,var(--leo-brand)_38%,#3f3f46)]">
            Schools only see a section after you keep it.
            {keptFillableCount > 0 ? ` ${keptFillableCount} kept.` : ''}
            {emptyCount > 0 ? ` ${sectionsWord(emptyCount)} still open.` : ''}
          </p>
          <ul className="mt-2 flex flex-wrap items-center gap-1.5">
            {chips.map((source) => (
              <li key={source} className="rounded-full border border-[color-mix(in_srgb,var(--leo-brand)_24%,white)] bg-leo-background px-2 py-0.5 text-[12px] leading-4 text-[color-mix(in_srgb,var(--leo-brand)_38%,#3f3f46)]">
                {bySource[source]} {leoSourceLabel(source)}
              </li>
            ))}
            {removedCount > 0 && onOpenAddSection ? (
              <li>
                <RestorePill count={removedCount} onClick={onOpenAddSection} />
              </li>
            ) : null}
          </ul>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={review.removeAll}
            className="inline-flex h-9 items-center rounded-[8px] border border-[color-mix(in_srgb,var(--leo-brand)_24%,white)] bg-leo-background px-3.5 text-[13px] font-semibold text-[color-mix(in_srgb,var(--leo-brand)_38%,#3f3f46)] hover:bg-[color-mix(in_srgb,var(--leo-brand)_6%,white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)]"
          >
            {partial ? 'Remove remaining' : 'Remove all'}
          </button>
          <button
            type="button"
            onClick={review.keepAll}
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-leo-cta px-4 text-[13px] font-semibold text-leo-cta-foreground hover:bg-[var(--leo-cta-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)] focus-visible:ring-offset-2"
          >
            <Check className="size-4" aria-hidden />
            {partial ? `Keep remaining (${count})` : 'Keep all'}
          </button>
        </div>
      </div>
    </motion.section>
  );
}

function RestorePill({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-full border border-[#c7d2fe] bg-white px-2.5 py-0.5 text-[12px] font-medium leading-4 text-[#3f51b5] hover:bg-[#eef0fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
    >
      <RotateCcw className="size-3" aria-hidden />
      {count} removed · Restore
    </button>
  );
}

export function LeoPendingStrip({ profile, section }: { profile: SiteProfileD; section: DSection }) {
  const review = useLeoReview();
  return (
    <div role="note" aria-label={`${D_SECTION_LABEL[section]} drafted by Leo`} className="flex items-center gap-2 border-t border-[color-mix(in_srgb,var(--leo-brand)_22%,white)] bg-gradient-to-r from-[color-mix(in_srgb,var(--leo-brand)_7%,white)] to-[color-mix(in_srgb,var(--leo-blob-1)_14%,white)] px-6 py-2.5">
      <LeoMark className="size-5 shrink-0 text-leo-brand" />
      <p className="min-w-0 flex-1 text-[13px] leading-5 text-[color-mix(in_srgb,var(--leo-brand)_38%,#3f3f46)]">
        <span className="font-semibold">Drafted by Leo</span> · {leoSourceLabel(profile.leoSource[section])}
      </p>
      <button
        type="button"
        onClick={() => review.remove(section)}
        className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[6px] px-2 text-[13px] font-semibold text-[color-mix(in_srgb,var(--leo-brand)_38%,#3f3f46)] hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)]"
      >
        <X className="size-3.5" aria-hidden />
        Remove
      </button>
      <button
        type="button"
        onClick={() => review.keep(section)}
        className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[6px] bg-leo-cta px-2.5 text-[13px] font-semibold text-leo-cta-foreground hover:bg-[var(--leo-cta-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)] focus-visible:ring-offset-1"
      >
        <Check className="size-3.5" aria-hidden />
        Keep
      </button>
    </div>
  );
}

export const SECTION_HINT: Partial<Record<DSection, string>> = {
  population: 'Who your units treat, so schools can match students to the right rotations.',
  capabilities: 'Specialties, disciplines hosted, and placement types.',
  placement: 'Onboarding, rotation length, capacity, and scheduling.',
  opportunities: 'Bring in availabilities, observerships, and jobs from Exxat, or add one manually.',
  achievements: 'Accreditations, awards, and publications help schools trust a placement site.',
  resources: 'Orientation guides and handbooks students need before day one.',
};

export const SECTION_TOPICS: Partial<Record<DSection, string[]>> = {
  population: ['Patient groups', 'Care settings', 'Annual volume'],
  capabilities: ['Specialties', 'Disciplines hosted', 'Placement types'],
  placement: ['Onboarding', 'Rotation length', 'Student capacity'],
  opportunities: ['Availabilities', 'Observerships', 'Jobs'],
  achievements: ['Accreditations', 'Awards', 'Publications'],
  resources: ['Orientation guide', 'Onboarding checklist', 'Parking map'],
};

const quietBtn =
  'inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#c6c6ca] bg-white px-3 text-[13px] font-medium text-[#3f3f46] hover:bg-[#f4f4f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]';
const leoQuietBtn =
  'inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[color-mix(in_srgb,var(--leo-brand)_32%,white)] bg-[color-mix(in_srgb,var(--leo-brand)_7%,white)] px-3 text-[13px] font-semibold text-leo-brand hover:bg-[color-mix(in_srgb,var(--leo-brand)_12%,white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)]';

/** Body for a built-in section with no content yet. Edit page only. The updated profile can pass its own hint. */
export function EmptySection({ section, hint, onAdd }: { section: DSection; hint?: string; onAdd: () => void }) {
  const review = useLeoReview();
  const records = section === 'opportunities';
  return (
    <div className="rounded-[16px] border border-dashed border-[#d9d6dc] bg-[#fcfcfd] px-5 py-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f4f5] px-2.5 py-0.5 text-[11px] font-medium leading-4 text-[#545454]">
          <Circle className="size-3 text-[#8c8c92]" aria-hidden />
          Not added yet
        </span>
      </div>
      {(hint ?? SECTION_HINT[section]) ? <p className="mt-2.5 text-[13px] leading-5 text-[#545454]">{hint ?? SECTION_HINT[section]}</p> : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {records ? (
          <>
            <button type="button" className={quietBtn} onClick={review.importOpportunities}>
              <Download className="size-3.5" aria-hidden />
              Import
            </button>
            <button type="button" className={quietBtn} onClick={onAdd}>
              <Plus className="size-3.5" aria-hidden />
              Add manually
            </button>
          </>
        ) : (
          <>
            <button type="button" className={leoQuietBtn} onClick={() => review.draft(section)}>
              <LeoMark className="size-4 text-leo-brand" />
              Draft with Leo
            </button>
            <button type="button" className={quietBtn} onClick={onAdd}>
              <Plus className="size-3.5" aria-hidden />
              Add manually
            </button>
          </>
        )}
      </div>
    </div>
  );
}
