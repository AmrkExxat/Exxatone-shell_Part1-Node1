import { Check, LoaderCircle, RefreshCw, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import leoMark from '../../../../assets/site-configuration/leo-union.png';
import {
  READING_STEPS,
  REVIEW_KEYS,
  canRegenerate,
  canSkip,
  fromBasics,
  fromRecords,
  locationSummary,
  reviewLabel,
  sectionSnippet,
  sourceHint,
  type LeoBasics,
  type LeoDecision,
  type ReviewKey,
} from '../../../data/prototype/leoBuilder';
import { SITE_LOCATIONS } from '../../../data/prototype/siteLocations';
import { activeSections, completionPercent, type SiteProfileD } from '../../../data/prototype/siteProfileD';
import { profileBtnOutline, profileBtnPrimary, profileBtnSecondary, profileField, profileFieldLabel } from '../../site-configuration/site-profile/profileUi';
import { RichTextField } from '../RichTextField';

const STEP_LABELS = ['Basics', 'Leo reads your sources', 'Review Leo’s draft', 'Finish'] as const;

export function StepRail({ index }: { index: number }) {
  return (
    <ol className="flex flex-col gap-2" aria-label="Build steps">
      {STEP_LABELS.map((label, step) => {
        const state = step < index ? 'done' : step === index ? 'current' : 'upcoming';
        return (
          <li key={label} className="flex items-center gap-2 text-[13px]" aria-current={state === 'current' ? 'step' : undefined}>
            <span
              className={`grid size-6 place-items-center rounded-full text-[12px] font-semibold ${
                state === 'current' ? 'bg-[#3f51b5] text-white' : state === 'done' ? 'bg-[#e8f6ef] text-[#0f5c3a]' : 'bg-[#f4f4f5] text-[#8c8c92]'
              }`}
            >
              {state === 'done' ? <Check className="size-3.5" aria-hidden /> : step + 1}
            </span>
            <span className={state === 'upcoming' ? 'text-[#8c8c92]' : 'font-medium text-[#101828]'}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function BasicsStep({
  siteId,
  basics,
  onChange,
  onBuild,
}: {
  siteId: string;
  basics: LeoBasics;
  onChange: (next: LeoBasics) => void;
  onBuild: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-[18px] font-semibold text-[#101828]">Start from what Exxat already has</h2>
        <p className="mt-1 text-[13px] leading-5 text-[#545454]">Leo uses these basics to draft the rest of Bedlam’s profile. Nothing is saved until you create the profile.</p>
      </div>
      <label className="block">
        <span className={profileFieldLabel}>Website</span>
        <input className={profileField} value={basics.website} onChange={(event) => onChange({ ...basics, website: event.target.value })} inputMode="url" />
      </label>
      <label className="block">
        <span className={profileFieldLabel}>EIN</span>
        <input className={profileField} value={basics.ein} onChange={(event) => onChange({ ...basics, ein: event.target.value })} />
      </label>
      <RichTextField label="About us" value={basics.aboutHtml} onChange={(aboutHtml) => onChange({ ...basics, aboutHtml })} placeholder="A short introduction to the site" />
      <div className="rounded-[12px] border border-[#e4e1e6] bg-[#f8f9fb] px-3 py-3">
        <p className="text-[13px] font-semibold text-[#101828]">Locations</p>
        <p className="mt-1 text-[13px] leading-5 text-[#545454]">{locationSummary()}</p>
        <Link to={`/site/${siteId}/locations`} className="mt-2 inline-flex text-[13px] font-semibold text-[#3f51b5] hover:underline">
          Manage locations
        </Link>
      </div>
      <button type="button" className={`${profileBtnPrimary} w-fit gap-1.5`} onClick={onBuild}>
        <Sparkles className="size-4" aria-hidden />
        Let Leo build my profile
      </button>
    </div>
  );
}

export function ReadingStep({ done, locations }: { done: number; locations: number }) {
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="flex items-center gap-3">
        <motion.img
          src={leoMark}
          alt=""
          className="size-10 rounded-full"
          animate={reduce ? undefined : { boxShadow: ['0 0 0 0 rgba(63,81,181,0)', '0 0 0 8px rgba(63,81,181,0.18)', '0 0 0 0 rgba(63,81,181,0)'] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
        <div>
          <h2 className="text-[18px] font-semibold text-[#101828]">Leo is reading your sources</h2>
          <p className="text-[13px] text-[#545454]">This usually takes a few seconds.</p>
        </div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#ececf0]" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={READING_STEPS.length} aria-label="Leo’s progress">
        <div className="h-full rounded-full bg-[#3f51b5] transition-[width] duration-500" style={{ width: `${(done / READING_STEPS.length) * 100}%` }} />
      </div>
      <p className="mt-2 text-[12px] tabular-nums text-[#545454]">
        {locations.toLocaleString()} of {SITE_LOCATIONS.length.toLocaleString()} locations mapped
      </p>
      <ul className="mt-4 flex flex-col gap-2">
        {READING_STEPS.map((label, index) => {
          const state = index < done ? 'done' : index === done ? 'active' : 'wait';
          return (
            <motion.li
              key={label}
              initial={reduce ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: state === 'wait' ? 0.45 : 1, x: 0 }}
              transition={{ delay: reduce ? 0 : index * 0.05 }}
              className="flex items-center gap-2 text-[14px] text-[#101828]"
            >
              {state === 'done' ? (
                <Check className="size-4 text-[#0f5c3a]" aria-hidden />
              ) : state === 'active' ? (
                <LoaderCircle className="size-4 animate-spin text-[#3f51b5]" aria-hidden />
              ) : (
                <span className="size-4 rounded-full border border-[#c6c6ca]" aria-hidden />
              )}
              {label}
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

export function ReviewStep({
  profile,
  decisions,
  shimmer,
  onAccept,
  onSkip,
  onEdit,
  onRegenerate,
  onAcceptAll,
  onFinish,
}: {
  profile: SiteProfileD;
  decisions: Record<ReviewKey, LeoDecision>;
  shimmer: ReviewKey | null;
  onAccept: (key: ReviewKey) => void;
  onSkip: (key: ReviewKey) => void;
  onEdit: (key: ReviewKey) => void;
  onRegenerate: (key: ReviewKey) => void;
  onAcceptAll: () => void;
  onFinish: () => void;
}) {
  const reviewed = REVIEW_KEYS.filter((key) => decisions[key] !== 'pending').length;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-semibold text-[#101828]">Review Leo’s draft</h2>
          <p className="text-[13px] text-[#545454]">
            {reviewed} of {REVIEW_KEYS.length} reviewed
          </p>
        </div>
        <button type="button" className={profileBtnOutline} onClick={onAcceptAll}>
          Accept all
        </button>
      </div>
      <ul className="mt-4 flex flex-col gap-3">
        {REVIEW_KEYS.map((key) => (
          <ReviewCard
            key={key}
            id={key}
            profile={profile}
            decision={decisions[key]}
            shimmer={shimmer === key}
            onAccept={() => onAccept(key)}
            onSkip={() => onSkip(key)}
            onEdit={() => onEdit(key)}
            onRegenerate={() => onRegenerate(key)}
          />
        ))}
      </ul>
      <button type="button" className={`${profileBtnPrimary} mt-4`} onClick={onFinish}>
        Continue
      </button>
    </div>
  );
}

function ReviewCard({
  id,
  profile,
  decision,
  shimmer,
  onAccept,
  onSkip,
  onEdit,
  onRegenerate,
}: {
  id: ReviewKey;
  profile: SiteProfileD;
  decision: LeoDecision;
  shimmer: boolean;
  onAccept: () => void;
  onSkip: () => void;
  onEdit: () => void;
  onRegenerate: () => void;
}) {
  const basics = fromBasics(id);
  const records = fromRecords(id);
  const snippet = sectionSnippet(profile, id);
  return (
    <li className={`rounded-[16px] border border-[#e4e1e6] bg-white p-4 ${shimmer ? 'animate-pulse' : ''}`}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[15px] font-semibold text-[#101828]">{reviewLabel(id)}</h3>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${basics || records ? 'bg-[#f4f4f5] text-[#3f3f46]' : 'bg-[#eee8ff] text-[#4c1d95]'}`}>
          {basics ? 'From your basics' : records ? 'From Exxat records' : 'Drafted by Leo'}
        </span>
        {decision === 'accepted' ? <span className="text-[12px] font-medium text-[#0f5c3a]">Accepted</span> : null}
        {decision === 'skipped' ? <span className="text-[12px] font-medium text-[#7a5200]">Left out</span> : null}
      </div>
      <p className="mt-1 text-[12px] text-[#727279]">{sourceHint(id)}</p>
      <p className="mt-2 line-clamp-3 text-[13px] leading-5 text-[#3f3f46]">{id === 'about' ? <TypeLine text={snippet} /> : snippet || 'No details yet.'}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={profileBtnPrimary} onClick={onAccept} disabled={decision === 'accepted'}>
          Accept
        </button>
        <button type="button" className={profileBtnSecondary} onClick={onEdit}>
          Edit
        </button>
        {canRegenerate(id) ? (
          <button type="button" className={`${profileBtnSecondary} gap-1`} onClick={onRegenerate}>
            <RefreshCw className="size-3.5" aria-hidden />
            Regenerate
          </button>
        ) : null}
        {canSkip(id) ? (
          <button type="button" className={profileBtnSecondary} onClick={onSkip} disabled={decision === 'skipped'}>
            Skip
          </button>
        ) : null}
      </div>
    </li>
  );
}

function TypeLine({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) {
      setCount(text.length);
      return;
    }
    setCount(0);
    const timer = window.setInterval(() => {
      setCount((current) => (current >= text.length ? current : current + 4));
    }, 16);
    return () => window.clearInterval(timer);
  }, [text, reduce]);
  return <>{text.slice(0, count)}</>;
}

export function FinishStep({ profile, onBack, onCreate }: { profile: SiteProfileD; onBack: () => void; onCreate: () => void }) {
  const included = 1 + activeSections(profile).length;
  return (
    <div>
      <h2 className="text-[18px] font-semibold text-[#101828]">Your profile is ready to create</h2>
      <p className="mt-2 text-[14px] leading-6 text-[#3f3f46]">
        Profile completion is {completionPercent(profile)}%. {included} sections are included, counting cover details. Overall public visibility stays on, so the public link is available after you open Preview.
      </p>
      <p className="mt-2 text-[13px] leading-5 text-[#545454]">Sections you skipped or left unreviewed are left out. You can edit everything after the profile is created.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={profileBtnPrimary} onClick={onCreate}>
          Create profile
        </button>
        <button type="button" className={profileBtnSecondary} onClick={onBack}>
          Back to review
        </button>
      </div>
    </div>
  );
}
