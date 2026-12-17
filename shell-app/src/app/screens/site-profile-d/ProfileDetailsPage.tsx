import { ArrowUp, Check, Circle, Loader2, MapPin, Pencil, Plus } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import bedlamLogo from '../../../assets/site-configuration/bedlam-logo.png';
import doctorIllustration from '../../../assets/site-profile/doctor.svg';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '../../components/ui/breadcrumb';
import { useSiteProfileD } from '../../data/SiteProfileDContext';
import { SITE_PROFILE_EDITION_LABEL, siteProfileBase } from '../../data/siteProfileEdition';
import { buildWithLeo, NOTE_LABEL, NOTE_SECTIONS, openFillable, READING_STEPS } from '../../data/prototype/leoBuilder';
import { prototypeSite } from '../../data/prototype/site';
import { SITE_LOCATIONS } from '../../data/prototype/siteLocations';
import { overviewText } from '../../data/prototype/siteProfile';
import {
  completionPercent,
  D_SECTION_LABEL,
  NETWORK_SCHOOL_COUNT,
  type DSection,
  type SiteProfileD,
} from '../../data/prototype/siteProfileD';
import { CoverBackdrop } from '../site-configuration/site-profile/CoverEditor';
import { SECTION_TOPICS } from './LeoReview';
import { LeoMark, LivePill, leoBadge, leoBtn } from './ProfileStatus';

const SUGGESTIONS = [
  'Clinical capabilities: Nursing, Physical Therapy, Occupational Therapy',
  'Placement information: Nursing cohorts run 6 to 8 weeks, up to 40 students each term',
  'Achievements: Joint Commission accredited, Magnet recognition',
];

const STEP_MS = 600;

export function ProfileDetailsPage() {
  const { siteId = '' } = useParams<{ siteId: string }>();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const fromConfig = params.get('from') === 'config';
  const reduce = useReducedMotion();
  const api = useSiteProfileD();
  const profile = api.profileFor(siteId).draft;
  const percent = completionPercent(profile);
  const open = openFillable(profile);
  const [note, setNote] = useState('');
  const [step, setStep] = useState(-1);
  const reading = step >= 0;
  const noteRef = useRef(note);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  noteRef.current = note;

  const profilePath = `${siteProfileBase(siteId, api.edition)}${fromConfig ? '?from=config&edit=1' : ''}`;

  useEffect(() => {
    if (params.get('leo') !== '1' || open.length === 0) return;
    const field = fieldRef.current;
    if (!field) return;
    field.focus({ preventScroll: true });
    field.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!reading) return;
    const last = READING_STEPS.length;
    if (step >= last) {
      const timer = window.setTimeout(() => {
        const count = openFillable(api.profileFor(siteId).draft).length;
        api.update(siteId, (draft) => buildWithLeo(draft, noteRef.current));
        navigate(profilePath, { replace: true });
        toast.success(`Leo drafted ${count} ${count === 1 ? 'section' : 'sections'}`, { description: 'Keep or remove each one before schools see it.' });
      }, reduce ? 300 : 450);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => setStep(reduce ? last : step + 1), reduce ? 0 : STEP_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, reading]);

  // Never show a redundant post-completion glossary screen; go straight to the canonical profile workspace.
  if (!reading && open.length === 0) {
    return <Navigate to={profilePath} replace />;
  }

  function addLabel(id: DSection) {
    const label = NOTE_LABEL[id];
    if (!label) return;
    const gap = note && !note.endsWith('\n') ? '\n' : '';
    const next = `${note}${gap}${label}: `;
    setNote(next);
    requestAnimationFrame(() => {
      fieldRef.current?.focus();
      fieldRef.current?.setSelectionRange(next.length, next.length);
    });
  }

  function applySuggestion(text: string) {
    if (note.includes(text)) return;
    const next = note.trim() ? `${note.replace(/\s+$/, '')}\n${text}` : text;
    setNote(next);
    requestAnimationFrame(() => {
      fieldRef.current?.focus();
      fieldRef.current?.setSelectionRange(next.length, next.length);
    });
  }

  function build() {
    if (reading) return;
    setStep(0);
  }

  return (
    <div className="w-full px-6 pb-12">
      <div className="sticky top-0 z-30 bg-neutral-50 pb-3 pt-4">
        <Breadcrumb>
          <BreadcrumbList className="text-[14px]">
            <BreadcrumbItem>
              <BreadcrumbLink asChild className="text-[#3f51b5] hover:text-[#3544a5] hover:underline">
                {fromConfig ? (
                  <Link to={`/site/${siteId}/site-configuration/site-details/designations`}>Site Configuration</Link>
                ) : (
                  <Link to={`/site/${siteId}`}>Home</Link>
                )}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild className="text-[#3f51b5] hover:text-[#3544a5] hover:underline">
                <Link to={profilePath}>{SITE_PROFILE_EDITION_LABEL[api.edition]}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-semibold text-[#101828]">Build with Leo</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="mt-1 flex w-full flex-col gap-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h1 className="text-[20px] font-semibold leading-7 text-[#101828]">Complete your Site Profile</h1>
            <LivePill />
            <span className="text-[13px] leading-5 text-[#727279]">
              {percent}% complete · visible to {NETWORK_SCHOOL_COUNT} schools
            </span>
          </div>

          <div>
          <ProfilePeek
            profile={profile}
            sections={open.slice(0, 3)}
            reading={reading}
            filled={step >= READING_STEPS.length}
            onEdit={() => navigate(profilePath)}
          />

          <motion.section
            aria-labelledby="leo-composer-title"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut', delay: reduce ? 0 : 0.1 }}
            className="relative -mt-6 overflow-hidden rounded-[24px] border border-[color-mix(in_srgb,var(--leo-brand)_16%,white)] bg-[linear-gradient(160deg,color-mix(in_srgb,var(--leo-brand)_6%,white)_0%,color-mix(in_srgb,var(--leo-blob-1)_14%,white)_45%,var(--leo-background)_100%)] p-6"
          >
          <div className="flex items-start gap-4">
            <span className={`size-10 shadow-[0_4px_12px_color-mix(in_srgb,var(--leo-brand)_28%,transparent)] ${leoBadge}`}>
              <LeoMark className="size-7" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="leo-composer-title" className="text-[18px] font-semibold leading-7 text-[#101828]">
                Tell Leo what schools should know
              </h2>
              <p className="mt-0.5 text-[13px] leading-5 text-[#545454]">
                Leo starts from your website, About us, and {SITE_LOCATIONS.length} locations. Add anything else, or let Leo build the rest.
              </p>
            </div>
            <img src={doctorIllustration} alt="" aria-hidden className="-my-3 hidden h-[92px] w-[92px] shrink-0 object-contain opacity-90 lg:block" />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {reading ? (
              <motion.div
                key="reading"
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reduce ? undefined : { opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-5"
              >
                <ol className="space-y-2.5 rounded-[16px] border border-[color-mix(in_srgb,var(--leo-brand)_16%,white)] bg-white px-5 py-4" aria-label="Leo is building your profile">
                  {READING_STEPS.map((label, index) => {
                    const done = index < step;
                    const current = index === step;
                    if (index > step) return null;
                    return (
                      <motion.li
                        key={label}
                        initial={reduce ? false : { opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25 }}
                        className="flex items-center gap-2.5 text-[14px] leading-5"
                      >
                        {done ? (
                          <span className="grid size-5 place-items-center rounded-full bg-[#ecfaf3] text-[#11ac78]">
                            <Check className="size-3.5" aria-hidden />
                          </span>
                        ) : current ? (
                          <Loader2 className="size-5 text-leo-brand motion-safe:animate-spin" aria-hidden />
                        ) : null}
                        <span className={done ? 'text-[#545454]' : 'font-medium text-[#101828]'}>{label}</span>
                      </motion.li>
                    );
                  })}
                </ol>
                <p className="sr-only" aria-live="polite">
                  {step >= READING_STEPS.length ? 'Leo finished drafting. Opening your site profile.' : READING_STEPS[step]}
                </p>
              </motion.div>
            ) : (
              <motion.div key="compose" initial={false} exit={reduce ? undefined : { opacity: 0, height: 0 }} transition={{ duration: 0.25 }}>
                <div className="relative mt-5 rounded-[16px] border border-[#c6c6ca] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-shadow focus-within:border-[var(--leo-cta-focus)] focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--leo-brand)_18%,transparent)]">
                  <label htmlFor="leo-note" className="sr-only">
                    Details for Leo
                  </label>
                  <textarea
                    id="leo-note"
                    ref={fieldRef}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                        event.preventDefault();
                        build();
                      }
                    }}
                    rows={3}
                    placeholder="Add details, for example: Nursing cohorts run 6 to 8 weeks"
                    className="block min-h-[96px] w-full resize-none rounded-[16px] bg-transparent px-4 pb-12 pt-3.5 text-[14px] leading-6 text-[#101828] placeholder:text-[#8c8c92] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Send to Leo"
                    onClick={build}
                    className="absolute bottom-3 right-3 grid size-8 place-items-center rounded-full bg-leo-cta text-leo-cta-foreground transition-colors hover:bg-[var(--leo-cta-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)] focus-visible:ring-offset-2"
                  >
                    <ArrowUp className="size-4" aria-hidden />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[12px] leading-4 text-[#727279]">Add a line for</span>
                  {NOTE_SECTIONS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => addLabel(id)}
                      className="inline-flex h-7 items-center gap-1 rounded-full border border-[#e4e1e6] bg-white px-2.5 text-[12px] font-medium text-[#3f3f46] transition-colors hover:border-leo-brand/40 hover:text-leo-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)]"
                    >
                      <Plus className="size-3" aria-hidden />
                      {NOTE_LABEL[id]}
                    </button>
                  ))}
                </div>

                <p className="mt-5 text-[12px] font-medium uppercase tracking-wide text-[#727279]">Try one of these</p>
                <ul className="mt-2 grid gap-2 sm:grid-cols-3">
                  {SUGGESTIONS.map((text) => {
                    const [label, body] = text.split(': ');
                    return (
                      <li key={text}>
                        <button
                          type="button"
                          onClick={() => applySuggestion(text)}
                          className="flex h-full w-full flex-col items-start gap-1 rounded-[12px] border border-[color-mix(in_srgb,var(--leo-blob-1)_35%,white)] bg-white/80 p-3 text-left transition-[border-color,transform] duration-200 hover:border-leo-brand/40 motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)]"
                        >
                          <span className="text-[12px] font-semibold leading-4 text-leo-brand">{label}</span>
                          <span className="text-[13px] leading-5 text-[#3f3f46]">{body}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <button type="button" className={leoBtn} onClick={build}>
                    <LeoMark />
                    Build with Leo
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(profilePath)}
                    className="text-[13px] font-medium text-[#3f51b5] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
                  >
                    Edit manually
                  </button>
                </div>
                <p className="mt-3 text-[12px] leading-4 text-[#727279]">Leo is in beta and can make mistakes. You review each section before it goes public.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>
          </div>
      </div>
    </div>
  );
}

function ProfilePeek({
  profile,
  sections,
  reading,
  filled,
  onEdit,
}: {
  profile: SiteProfileD;
  sections: DSection[];
  reading: boolean;
  filled: boolean;
  onEdit: () => void;
}) {
  const { cover } = profile;
  const about = overviewText(profile.aboutHtml);
  const meta = [profile.organisationType, prototypeSite.city, cover.websiteLabel].filter(Boolean).join(' · ');

  return (
    <div className="group relative">
      <button
        type="button"
        onClick={onEdit}
        className="absolute right-5 top-5 z-10 inline-flex h-8 items-center gap-1.5 rounded-full border border-[#c6c6ca] bg-white px-3 text-[13px] font-medium text-[#3f3f46] shadow-sm transition-colors hover:bg-[#f4f4f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
      >
        <Pencil className="size-3.5" aria-hidden />
        Edit profile
      </button>
      <div
        onClick={onEdit}
        className="cursor-pointer overflow-hidden rounded-[24px] border border-[#e4e1e6] bg-white transition-shadow group-hover:shadow-[0_0_0_3px_rgba(63,81,181,0.12)] [mask-image:linear-gradient(to_bottom,black_58%,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,black_58%,transparent)]"
      >
        <div className="relative flex">
          <div className="relative flex min-w-0 flex-1 items-start gap-4 px-7 py-6">
            <img src={cover.logoImage || bedlamLogo} alt={`${cover.name} logo`} className="size-16 shrink-0 object-contain" />
            <div className="min-w-0 flex-1 pr-28">
              <p className="text-[18px] font-bold leading-6 text-black">{cover.name}</p>
              <p className="mt-1 text-[13px] leading-5 text-[#727279]">{meta}</p>
              {about ? <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-[#545454]">{about}</p> : null}
            </div>
          </div>
          <CoverBackdrop cover={cover} tone="soft" className="hidden w-[28%] shrink-0 sm:block" />
        </div>
        <div className="border-t border-[#eeeef0] px-7 pb-8 pt-4">
          <LocationsPeek profile={profile} />
          <ul className="space-y-2.5">
            {sections.map((id) => {
              const topics = (SECTION_TOPICS[id] ?? []).join(' · ');
              return (
                <li
                  key={id}
                  className="flex items-center justify-between gap-3 rounded-[12px] border border-dashed border-[#d9d6dc] bg-[#fcfcfd] px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {filled ? (
                      <span className="grid size-4 shrink-0 place-items-center rounded-full bg-[#ecfaf3] text-[#11ac78]">
                        <Check className="size-3" aria-hidden />
                      </span>
                    ) : reading ? (
                      <Loader2 className="size-4 shrink-0 text-leo-brand motion-safe:animate-spin" aria-hidden />
                    ) : (
                      <Circle className="size-4 shrink-0 text-[#8c8c92]" aria-hidden />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold leading-5 text-[#101828]">{D_SECTION_LABEL[id]}</p>
                      {topics ? <p className="truncate text-[12px] leading-4 text-[#727279]">{topics}</p> : null}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium leading-4 ${
                      filled
                        ? 'bg-[#ecfaf3] font-semibold text-[#0f5c3a]'
                        : reading
                          ? 'bg-[color-mix(in_srgb,var(--leo-brand)_8%,white)] text-leo-brand'
                          : 'bg-[#f4f4f5] text-[#727279]'
                    }`}
                  >
                    {filled ? 'Drafted' : reading ? 'Drafting…' : 'Not added yet'}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Locations are already filled from Exxat, so the card shows a clipped glimpse above the empty sections. */
function LocationsPeek({ profile }: { profile: SiteProfileD }) {
  const featured = profile.locationSelection.featuredIds
    .map((id) => SITE_LOCATIONS.find((location) => location.id === id)?.name)
    .filter((name): name is string => Boolean(name));
  return (
    <div className="relative mb-4 max-h-[60px] overflow-hidden rounded-[16px] border border-[#e4e1e6] bg-white px-4 pt-3">
      <div className="flex items-center gap-2">
        <MapPin className="size-5 text-[#3f3f46]" aria-hidden />
        <p className="text-[14px] font-bold leading-5 text-black">Locations</p>
        <span className="text-[12px] leading-4 text-[#727279]">{SITE_LOCATIONS.length} from Exxat</span>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {featured.map((name) => (
          <li key={name} className="rounded-full border border-[#c6c6ca] bg-white px-2.5 py-1 text-[12px] font-medium leading-4 text-[#3f3f46]">
            {name}
          </li>
        ))}
      </ul>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent" aria-hidden />
    </div>
  );
}
