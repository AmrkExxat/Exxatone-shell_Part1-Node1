import { Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../../components/ui/alert-dialog';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '../../../components/ui/breadcrumb';
import { useSiteProfileD } from '../../../data/SiteProfileDContext';
import {
  READING_STEPS,
  REVIEW_KEYS,
  applyDrafted,
  basicsChanged,
  canRegenerate,
  canSkip,
  coldStart,
  emptyDecisions,
  initialBasics,
  reviewPreview,
  withVariant,
  type LeoBasics,
  type LeoDecision,
  type ReviewKey,
} from '../../../data/prototype/leoBuilder';
import { SITE_LOCATIONS } from '../../../data/prototype/siteLocations';
import type { DSection } from '../../../data/prototype/siteProfileD';
import { profileLinkAction } from '../../site-configuration/site-profile/profileUi';
import { LocationsDrawer } from '../LocationsDrawer';
import { BuilderEditors } from './BuilderEditors';
import { BuilderPreview } from './BuilderPreview';
import { BasicsStep, FinishStep, ReadingStep, ReviewStep, StepRail } from './BuilderSteps';

const ORDER = ['basics', 'reading', 'review', 'finish'] as const;
type Step = (typeof ORDER)[number];

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function BuildWithLeoPage() {
  const { siteId = '' } = useParams<{ siteId: string }>();
  const navigate = useNavigate();
  const api = useSiteProfileD();
  const [step, setStep] = useState<Step>('basics');
  const [basics, setBasics] = useState<LeoBasics>(initialBasics);
  const [working, setWorking] = useState(() => coldStart(initialBasics()));
  const [decisions, setDecisions] = useState<Record<ReviewKey, LeoDecision>>(emptyDecisions);
  const [variants, setVariants] = useState<Partial<Record<DSection, 0 | 1>>>({});
  const [shimmer, setShimmer] = useState<ReviewKey | null>(null);
  const [editor, setEditor] = useState<ReviewKey | null>(null);
  const [exitOpen, setExitOpen] = useState(false);
  const [readCount, setReadCount] = useState(0);
  const [locationTick, setLocationTick] = useState(0);
  const [live, setLive] = useState('Basics');

  useEffect(() => {
    if (step !== 'reading') return;
    const reduce = prefersReducedMotion();
    if (reduce) {
      setReadCount(READING_STEPS.length);
      setLocationTick(SITE_LOCATIONS.length);
      const done = window.setTimeout(() => {
        setStep('review');
        setLive('Review Leo’s draft');
      }, 300);
      return () => window.clearTimeout(done);
    }
    setReadCount(0);
    setLocationTick(0);
    const rowTimers = READING_STEPS.map((_, index) => window.setTimeout(() => setReadCount(index + 1), (index + 1) * 750));
    const tickTimers = Array.from({ length: 12 }, (_, index) =>
      window.setTimeout(() => setLocationTick(Math.round(((index + 1) / 12) * SITE_LOCATIONS.length)), (index + 1) * 280),
    );
    const done = window.setTimeout(() => {
      setStep('review');
      setLive('Review Leo’s draft');
    }, READING_STEPS.length * 750 + 450);
    return () => {
      rowTimers.forEach((timer) => window.clearTimeout(timer));
      tickTimers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(done);
    };
  }, [step]);

  function begin() {
    setWorking(applyDrafted(coldStart(basics), variants));
    setStep('reading');
    setLive('Leo is reading your sources');
  }

  function decide(key: ReviewKey, decision: LeoDecision) {
    setDecisions((current) => ({ ...current, [key]: decision }));
  }

  function regenerate(key: ReviewKey) {
    if (!canRegenerate(key)) return;
    const section = key;
    const flip = () => {
      const next: 0 | 1 = variants[section] === 1 ? 0 : 1;
      setVariants((current) => ({ ...current, [section]: next }));
      setWorking((current) => withVariant(current, section, next));
      setShimmer(null);
    };
    if (prefersReducedMotion()) {
      flip();
      return;
    }
    setShimmer(key);
    window.setTimeout(flip, 900);
  }

  function acceptAll() {
    setDecisions((current) => {
      const next = { ...current };
      REVIEW_KEYS.forEach((key) => {
        if (next[key] !== 'skipped') next[key] = 'accepted';
      });
      return next;
    });
  }

  function createProfile() {
    const previous = api.profileFor(siteId).draft;
    const built = { ...reviewPreview(working, decisions), showVisibilitySettings: true };
    api.update(siteId, () => built);
    navigate(`/site/${siteId}/site-profile`);
    toast.success('Profile created with Leo', {
      duration: 8000,
      action: { label: 'Undo', onClick: () => api.update(siteId, () => previous) },
    });
  }

  function requestExit() {
    if (step !== 'basics' || basicsChanged(basics)) setExitOpen(true);
    else navigate(`/site/${siteId}/site-configuration/site-details/profile-details`);
  }

  const preview = step === 'basics' || step === 'reading' ? coldStart(basics) : reviewPreview(working, decisions);
  const stepIndex = ORDER.indexOf(step);

  return (
    <div className="w-full px-6 pb-12 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Breadcrumb>
            <BreadcrumbList className="text-[14px]">
              <BreadcrumbItem>
                <BreadcrumbLink asChild className="text-[#3f51b5] hover:underline">
                  <Link to={`/site/${siteId}`}>Home</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild className="text-[#3f51b5] hover:underline">
                  <Link to={`/site/${siteId}/site-configuration/site-details/profile-details`}>Site Profile</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-semibold text-[#101828]">Build with Leo</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#eee8ff] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#4c1d95]">
            <Sparkles className="size-3" aria-hidden />
            Beta
          </p>
        </div>
        <button type="button" className={profileLinkAction} onClick={requestExit}>
          Exit
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>

      <div className="mt-4 flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="flex w-full flex-col gap-5 xl:w-[44%]">
          <StepRail index={stepIndex} />
          {step === 'basics' ? <BasicsStep siteId={siteId} basics={basics} onChange={setBasics} onBuild={begin} /> : null}
          {step === 'reading' ? <ReadingStep done={readCount} locations={locationTick} /> : null}
          {step === 'review' ? (
            <ReviewStep
              profile={working}
              decisions={decisions}
              shimmer={shimmer}
              onAccept={(key) => decide(key, 'accepted')}
              onSkip={(key) => canSkip(key) && decide(key, 'skipped')}
              onEdit={setEditor}
              onRegenerate={regenerate}
              onAcceptAll={acceptAll}
              onFinish={() => {
                setStep('finish');
                setLive('Finish');
              }}
            />
          ) : null}
          {step === 'finish' ? (
            <FinishStep
              profile={reviewPreview(working, decisions)}
              onBack={() => {
                setStep('review');
                setLive('Review Leo’s draft');
              }}
              onCreate={createProfile}
            />
          ) : null}
        </div>
        <aside className="w-full xl:sticky xl:top-4 xl:max-h-[calc(100vh-5rem)] xl:w-[56%] xl:overflow-y-auto" aria-label="Live preview">
          <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-[#727279]">Live preview</p>
          <BuilderPreview profile={preview} reading={step === 'reading'} animatePins={step === 'review'} />
        </aside>
      </div>

      <BuilderEditors
        editor={editor === 'locations' ? null : editor}
        profile={working}
        onOpenChange={(open) => !open && setEditor(null)}
        onProfile={(next, key) => {
          setWorking(next);
          decide(key, 'accepted');
          setEditor(null);
        }}
      />
      {editor === 'locations' ? <LocationsDrawer open siteId={siteId} onOpenChange={(open) => !open && setEditor(null)} /> : null}

      <AlertDialog open={exitOpen} onOpenChange={setExitOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Leave Build with Leo?</AlertDialogTitle>
            <AlertDialogDescription>This draft is not saved. The current site profile stays as it is.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep building</AlertDialogCancel>
            <button
              type="button"
              className="inline-flex h-9 items-center rounded-[6px] bg-[#3f51b5] px-4 text-[13px] font-semibold text-white"
              onClick={() => navigate(`/site/${siteId}/site-configuration/site-details/profile-details`)}
            >
              Leave
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
