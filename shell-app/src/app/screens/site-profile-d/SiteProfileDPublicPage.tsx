import { FileDown, Share2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { Toaster } from 'sonner';
import { useSiteProfileD } from '../../data/SiteProfileDContext';
import { presentProfileCards, publicProfilePath } from '../../data/siteProfileEdition';
import { listedCards, previewSummary, resolveAudience, type DAudience, type DCustomCard, type DSection, type SiteProfileD } from '../../data/prototype/siteProfileD';
import { profileBtnOutline } from '../site-configuration/site-profile/profileUi';
import { PreviewAudienceBar } from './PreviewAudienceBar';
import { SiteProfileDHeader, useSectionTabs } from './SiteProfileDHeader';
import { useCompactCover } from './useCompactCover';
import { SiteProfileDSections } from './SiteProfileDSections';
import { SiteProfileDShareDialog } from './SiteProfileDShareDialog';

const PRINT = `
@media print {
  body * { visibility: hidden; }
  .profile-d-print, .profile-d-print * { visibility: visible; }
  .profile-d-print { position: absolute; left: 0; top: 0; width: 100%; }
}
`;

const ICON_BTN =
  'inline-flex size-9 items-center justify-center rounded-[6px] border border-[#e5e7eb] bg-white text-[#3f3f46] hover:bg-[#f5f5f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]';

function shareUrlFor(siteId: string, audience: DAudience, path: string) {
  const view = `${path}/view`;
  return audience === 'public' ? `${window.location.origin}${view}` : `${window.location.origin}${view}?as=member`;
}

function Unavailable() {
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-[20px] font-semibold text-[#101828]">This profile is shared inside Exxat One</h1>
      <p className="mt-2 text-[14px] leading-6 text-[#616161]">Sign in to Exxat One to view it. The site has not turned on a public link.</p>
    </main>
  );
}

function ProfileBody({ profile, audience, coverTop = 0, edition = 'current' }: { profile: SiteProfileD; audience: DAudience; coverTop?: number; edition?: 'current' | 'next' }) {
  const cards = presentProfileCards(listedCards(profile, audience), edition);
  const builtInIds = cards.filter((card) => card.builtIn).map((card) => card.id as DSection);
  const customShown = cards
    .filter((card) => !card.builtIn)
    .map((card) => profile.customCards.find((item) => item.id === card.id))
    .filter((card): card is DCustomCard => Boolean(card));
  const { rootRef, active, go } = useSectionTabs(cards.map((card) => card.id));
  const compactCover = useCompactCover(rootRef);

  return (
    <div ref={rootRef} className="profile-d-print mx-auto w-full px-6 pb-12">
      <div id="d-cover" className="sticky z-20 bg-neutral-50 pb-3" style={{ top: coverTop }}>
        <SiteProfileDHeader profile={profile} tabs={cards} active={active} editing={false} compact={compactCover} onTab={go} onEditCover={() => undefined} />
      </div>
      {cards.length ? (
        <SiteProfileDSections edition={edition} profile={profile} sections={builtInIds} customCards={customShown} editing={false} onEdit={() => undefined} />
      ) : (
        <p className="rounded-[24px] border border-[#c6c6ca] bg-white px-6 py-8 text-center text-[14px] text-[#727279]">No sections are included in this preview.</p>
      )}
    </div>
  );
}

export function SiteProfileDPreviewTab() {
  const { siteId = '' } = useParams<{ siteId: string }>();
  const [params, setParams] = useSearchParams();
  const api = useSiteProfileD();
  const stored = api.profileFor(siteId);
  const profile = stored.draft;
  const requested = params.get('as') === 'member' ? 'member' : params.get('as') === 'public' ? 'public' : null;
  const audience = resolveAudience(profile, requested);
  const summary = previewSummary(profile, audience);
  const [shareOpen, setShareOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const [barHeight, setBarHeight] = useState(72);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const measure = () => setBarHeight(Math.ceil(bar.getBoundingClientRect().height));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  return (
    <main className="h-screen overflow-y-auto bg-neutral-50">
      <style>{PRINT}</style>
      <Toaster position="top-center" />
      <div id="d-profile-bar" ref={barRef} className="sticky top-0 z-30 border-b border-[#ececf0] bg-neutral-50 px-6 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <PreviewAudienceBar
              profile={profile}
              audience={audience}
              summary={summary}
              onAudience={(next) => setParams({ as: next })}
            />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" className={ICON_BTN} onClick={() => window.print()} aria-label="Download PDF">
              <FileDown className="size-4" aria-hidden />
            </button>
            <button type="button" className={`${profileBtnOutline} gap-1.5`} onClick={() => setShareOpen(true)}>
              <Share2 className="size-4" aria-hidden />
              Share
            </button>
          </div>
        </div>
      </div>
      <ProfileBody profile={profile} audience={audience} coverTop={barHeight} edition={api.edition} />
      <SiteProfileDShareDialog
        open={shareOpen}
        url={shareUrlFor(siteId, audience, publicProfilePath(siteId, api.edition))}
        audience={audience}
        publicAvailable={profile.showVisibilitySettings}
        shown={summary.shown}
        total={summary.total}
        onOpenChange={setShareOpen}
      />
    </main>
  );
}

/** Clean shared page. No preview toolbar. */
export function SiteProfileDPublicPage() {
  const { siteId = '' } = useParams<{ siteId: string }>();
  const [params] = useSearchParams();
  const api = useSiteProfileD();
  const stored = api.profileFor(siteId);
  const asMember = params.get('as') === 'member';
  if (!asMember && !stored.draft.showVisibilitySettings) return <Unavailable />;
  const audience: DAudience = asMember ? 'member' : 'public';

  return (
    <main className="h-screen overflow-y-auto bg-neutral-50">
      <style>{PRINT}</style>
      <div className="pt-6">
        <ProfileBody profile={stored.draft} audience={audience} edition={api.edition} />
      </div>
    </main>
  );
}
