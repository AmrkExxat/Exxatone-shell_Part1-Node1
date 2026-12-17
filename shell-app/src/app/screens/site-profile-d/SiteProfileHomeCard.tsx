import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router';
import bedlamLogo from '../../../assets/site-configuration/bedlam-logo.png';
import { useSiteProfileD } from '../../data/SiteProfileDContext';
import { prototypeSite } from '../../data/prototype/site';
import { NETWORK_SCHOOL_COUNT, siteProfilePending } from '../../data/prototype/siteProfileD';
import { selectedEdition, siteProfileBase } from '../../data/siteProfileEdition';
import { LeoMark, LivePill, ProgressRing, SectionChips, leoBtn } from './ProfileStatus';

/** Home: the site's profile in collapsed form, with a nudge to finish it. Hidden once every section is kept. */
export function SiteProfileHomeCard({ siteId }: { siteId: string }) {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const edition = selectedEdition();
  const base = siteProfileBase(siteId, edition);
  const profile = useSiteProfileD().profileFor(siteId, edition).draft;
  const pending = siteProfilePending(profile);
  if (!pending) return null;
  const { cover } = profile;
  const reviewing = pending.pendingReview > 0;
  const inProgress = !reviewing && pending.started && pending.emptyCount > 0;
  const meta = [profile.organisationType, prototypeSite.city, cover.websiteLabel].filter(Boolean).join(' · ');

  if (edition === 'next') {
    return (
      <motion.section
        aria-label="Site Profile"
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative mt-3 overflow-hidden rounded-2xl border border-[#e4e1e6] bg-white"
      >
        <div className="flex items-start gap-3 px-4 py-3">
          <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-[#e4e1e6] bg-white">
            <img src={cover.logoImage || bedlamLogo} alt="" className="size-8 object-contain" />
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex min-w-0 items-center gap-2">
              <p className="truncate text-[15px] font-semibold leading-5 text-[#101828]">{cover.name}</p>
              <LivePill />
            </div>
            <p className="truncate text-[12px] font-medium leading-4 text-[#545454]">Site Profile</p>
            <p className="mt-0.5 truncate text-[12px] leading-4 text-[#727279]">{meta}</p>
          </div>
          <span className="self-center">
            <ProgressRing percent={pending.percent} size={36} />
          </span>
          <button
            type="button"
            onClick={() => navigate(base)}
            className="inline-flex h-8 shrink-0 items-center gap-1 self-center rounded-[8px] border border-[#c6c6ca] bg-white px-3 text-[13px] font-semibold text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
          >
            View/Edit Profile
            <ArrowRight className="size-3.5" aria-hidden />
          </button>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      aria-label="Site Profile"
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="relative mt-3 overflow-hidden rounded-2xl border border-[#e4e1e6] bg-white"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-leo-brand to-leo-blob-1" aria-hidden />
      <div className="flex flex-col gap-4 py-4 pl-5 pr-5 lg:flex-row lg:items-center lg:gap-6">
        <div className="flex min-w-0 items-center gap-3 lg:w-[300px] lg:shrink-0">
          <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#e4e1e6] bg-white">
            <img src={cover.logoImage || bedlamLogo} alt="" className="size-10 object-contain" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold leading-5 text-[#101828]">{cover.name}</p>
            <p className="truncate text-[12px] font-semibold leading-4 text-[#3f51b5]">Site Profile</p>
            <p className="mt-0.5 truncate text-[12px] leading-4 text-[#727279]">{meta}</p>
            <p className="mt-1.5">
              <LivePill />
            </p>
          </div>
        </div>

        <div className="min-w-0 flex-1 lg:border-l lg:border-[#eeeef0] lg:pl-6">
          <p className="text-[14px] leading-5 text-[#3f3f46]">
            {reviewing ? (
              <>
                <span className="font-semibold text-[#101828]">
                  Leo drafted {pending.pendingReview} {pending.pendingReview === 1 ? 'section' : 'sections'} for review
                  {pending.emptyCount > 0 ? `, and ${pending.emptyCount} more ${pending.emptyCount === 1 ? 'is' : 'are'} still open` : ''}.
                </span>{' '}
                Schools only see a section after you keep it.
              </>
            ) : inProgress ? (
              <>
                <span className="font-semibold text-[#101828]">Your profile is {pending.percent}% complete.</span> Finish the remaining{' '}
                {pending.emptyCount === 1 ? 'section' : `${pending.emptyCount} sections`} so {NETWORK_SCHOOL_COUNT} partner schools get the full picture.
              </>
            ) : (
              <>
                <span className="font-semibold text-[#101828]">{NETWORK_SCHOOL_COUNT} partner schools</span> can already see your profile, but only the basics are filled in.
                Finish the open sections so schools know what a placement at Bedlam looks like.
              </>
            )}
          </p>
          <div className="mt-2.5">
            <SectionChips labels={pending.openLabels} />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-4">
          <ProgressRing percent={pending.percent} />
          <div className="flex flex-col items-start gap-1.5">
            {reviewing ? (
              <button type="button" className={leoBtn} onClick={() => navigate(base)}>
                <LeoMark />
                Review drafts
              </button>
            ) : inProgress ? (
              <button type="button" className={leoBtn} onClick={() => navigate(`${base}?draftRemaining=1`)}>
                <LeoMark />
                Draft remaining with Leo
              </button>
            ) : (
              <button type="button" className={leoBtn} onClick={() => navigate(`${base}/leo?leo=1`)}>
                <LeoMark />
                Complete with Leo
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate(base)}
              className="inline-flex items-center gap-1 px-1 text-[13px] font-medium text-[#3f51b5] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
            >
              View profile
              <ArrowRight className="size-3.5" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
