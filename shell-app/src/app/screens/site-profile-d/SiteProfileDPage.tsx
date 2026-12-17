import { Eye, FileDown, Minus, Plus, Share2, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '../../components/ui/breadcrumb';
import { useSiteProfileD } from '../../data/SiteProfileDContext';
import { presentProfileCards, publicProfilePath, SITE_PROFILE_EDITION_LABEL, siteProfileBase } from '../../data/siteProfileEdition';
import { overviewText } from '../../data/prototype/siteProfile';
import {
  clampCardLimit,
  keepSection,
  listedCards,
  previewSummary,
  siteProfilePending,
  toSiteProfileDraft,
  type DCoverTone,
  type DCustomCard,
  type DSection,
} from '../../data/prototype/siteProfileD';
import { ContactsDrawer } from './ContactsDrawer';
import { CoverEditor } from '../site-configuration/site-profile/CoverEditor';
import { ResourcesEditor } from '../site-configuration/site-profile/ResourcesEditor';
import { profileBtnOutline, profileBtnSecondary } from '../site-configuration/site-profile/profileUi';
import { CapabilitiesEditor } from './CapabilitiesEditor';
import { LeoReviewBanner, useLeoReview } from './LeoReview';
import { LocationsDrawer } from './LocationsDrawer';
import { OpportunitiesEditor } from './OpportunitiesSection';
import { StaffDrawer } from './StaffSection';
import { AchievementsEditor, PlacementInfoEditor, PopulationEditor } from './PlacementInfoEditor';
import { SiteProfileDHeader, useSectionTabs } from './SiteProfileDHeader';
import { useCompactCover } from './useCompactCover';
import { SiteProfileDRail } from './SiteProfileDRail';
import { AboutUsEditor, CustomCardEditor, SiteProfileDSections, type RemoveTarget } from './SiteProfileDSections';
import { SiteProfileDShareDialog } from './SiteProfileDShareDialog';

const PRINT = `
@media print {
  body * { visibility: hidden; }
  .profile-d-print, .profile-d-print * { visibility: visible; }
  .profile-d-print { position: absolute; left: 0; top: 0; width: 100%; }
}
`;

const ICON_BTN =
  'inline-flex size-9 items-center justify-center rounded-[6px] text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]';

export function SiteProfileDPage() {
  const { siteId = '' } = useParams<{ siteId: string }>();
  const [searchParams] = useSearchParams();
  const fromConfig = searchParams.get('from') === 'config';
  const stayOnEditor = searchParams.get('edit') === '1';
  const api = useSiteProfileD();
  const edition = api.edition;
  const profileBase = siteProfileBase(siteId, edition);
  const review = useLeoReview();
  const stored = api.profileFor(siteId);
  const profile = stored.draft;
  const draft = toSiteProfileDraft(profile);
  const shareUnlocked = api.isShareUnlocked(siteId);
  const [editor, setEditor] = useState<DSection | 'cover' | null>(null);
  const [customDraft, setCustomDraft] = useState<DCustomCard | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(true);
  const barRef = useRef<HTMLDivElement>(null);
  const [barHeight, setBarHeight] = useState(76);
  const [pendingRemove, setPendingRemove] = useState<RemoveTarget | null>(null);
  const shareAudience = profile.showVisibilitySettings ? 'public' : 'member';
  const summary = previewSummary(profile, shareAudience);
  const updated = edition === 'next';
  const cards = presentProfileCards(listedCards(profile, 'edit'), edition);
  const builtInIds = cards.filter((card) => card.builtIn).map((card) => card.id as DSection);
  const customShown = cards
    .filter((card) => !card.builtIn)
    .map((card) => profile.customCards.find((item) => item.id === card.id))
    .filter((card): card is DCustomCard => Boolean(card));
  const { rootRef, active, go } = useSectionTabs(cards.map((card) => card.id));
  const compactCover = useCompactCover(rootRef);
  const shareUrl = profile.showVisibilitySettings
    ? `${window.location.origin}${publicProfilePath(siteId, edition)}/view`
    : `${window.location.origin}${publicProfilePath(siteId, edition)}/view?as=member`;
  const close = (open: boolean) => !open && setEditor(null);
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const measure = () => setBarHeight(bar.getBoundingClientRect().height);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  function openAddSection() {
    setCustomDraft({ id: `card-${Date.now()}`, title: '', body: '' });
  }

  function openPreview() {
    api.markPreviewed(siteId);
    window.open(publicProfilePath(siteId, edition), '_blank', 'noopener');
  }

  function removeCard(target: RemoveTarget) {
    setPendingRemove(null);
    if (target.kind === 'section') {
      const previous = profile;
      api.update(siteId, (current) => ({ ...keepSection(current, target.id), removedSections: [...current.removedSections, target.id] }));
      toast.success(`“${target.label}” removed`, {
        duration: 8000,
        description: 'Re-add it anytime from + Add a section.',
        action: {
          label: 'Undo',
          onClick: () => api.update(siteId, () => previous),
        },
      });
      return;
    }
    const index = profile.customCards.findIndex((card) => card.id === target.id);
    const removed = profile.customCards[index];
    if (!removed) return;
    api.update(siteId, (current) => ({ ...current, customCards: current.customCards.filter((card) => card.id !== target.id) }));
    toast.success(`“${target.label}” removed`, {
      duration: 8000,
      action: {
        label: 'Undo',
        onClick: () =>
          api.update(siteId, (current) => {
            if (current.customCards.some((card) => card.id === removed.id)) return current;
            const next = [...current.customCards];
            next.splice(Math.min(index, next.length), 0, removed);
            return { ...current, customCards: next };
          }),
      },
    });
  }

  const pending = siteProfilePending(profile);
  if (fromConfig && !stayOnEditor && !updated && pending && !pending.started) {
    return <Navigate to={`${profileBase}/leo?leo=1&from=config`} replace />;
  }

  function setCardLimit(next: number) {
    api.update(siteId, (current) => ({ ...current, cardLimit: clampCardLimit(next) }));
  }

  return (
    <div ref={rootRef} className="w-full px-6 pb-12">
      <style>{PRINT}</style>
      <div id="d-profile-bar" ref={barRef} className="sticky top-0 z-30 bg-neutral-50 pb-3 pt-4">
        <div className="flex items-center justify-between gap-4">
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
                <BreadcrumbPage className="font-semibold text-[#101828]">{SITE_PROFILE_EDITION_LABEL[edition]}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" className={ICON_BTN} onClick={() => window.print()} aria-label="Download PDF">
              <FileDown className="size-4" aria-hidden />
            </button>
            <button type="button" className={`${profileBtnOutline} min-w-[6.5rem] gap-1.5`} onClick={openPreview}>
              <Eye className="size-4" aria-hidden />
              Preview
            </button>
            <button
              type="button"
              className={`${shareUnlocked ? profileBtnOutline : profileBtnSecondary} gap-1.5`}
              disabled={!shareUnlocked}
              aria-label={shareUnlocked ? 'Share' : 'Share. Open Preview once to share this profile.'}
              title={shareUnlocked ? undefined : 'Open Preview once to share this profile.'}
              onClick={() => setShareOpen(true)}
            >
              <Share2 className="size-4" aria-hidden />
              Share
            </button>
          </div>
        </div>
        <p className="mt-1 text-[13px] leading-5 text-[#616161]">Edits save when you click Save in a section. Open Preview to share.</p>
      </div>

      <div className="mt-1 flex w-full flex-col items-stretch gap-5 xl:flex-row">
        <div className="profile-d-print flex w-full min-w-0 flex-1 flex-col gap-5 transition-[width] duration-500 ease-out">
          <div id="d-cover" className="sticky z-20 bg-neutral-50 pb-1 [overflow-anchor:none]" style={{ top: barHeight }}>
            <SiteProfileDHeader profile={profile} tabs={cards} active={active} editing compact={compactCover} onTab={go} onEditCover={() => setEditor('cover')} />
          </div>
          {updated ? null : <LeoReviewBanner profile={profile} onOpenAddSection={openAddSection} />}
          {cards.length ? (
            <SiteProfileDSections
              edition={edition}
              profile={profile}
              sections={builtInIds}
              customCards={customShown}
              editing
              onEdit={setEditor}
              onEditCustom={(id) => {
                const card = profile.customCards.find((item) => item.id === id);
                if (card) setCustomDraft(card);
              }}
              onRemove={setPendingRemove}
              nudges
            />
          ) : (
            <p className="rounded-[24px] border border-[#c6c6ca] bg-white px-6 py-8 text-center text-[14px] text-[#727279]">No sections are included in this preview.</p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={openAddSection}
                className="inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-[8px] border border-dashed border-[#3f51b5] bg-white px-4 text-[14px] font-semibold text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
              >
                <Plus className="size-4" aria-hidden />
                <span>Add a section</span>
                {profile.removedSections.length > 0 ? (
                  <span className="rounded-full bg-[#eef0fb] px-2 py-0.5 text-[11px] font-semibold text-[#3f51b5]">
                    {profile.removedSections.length} standard hidden
                  </span>
                ) : null}
              </button>
              <div className="flex h-11 shrink-0 items-center gap-2 rounded-[8px] border border-[#c6c6ca] bg-white px-3">
                <span className="text-[13px] font-medium text-[#3f3f46]">Cards on preview and share</span>
                <button
                  type="button"
                  aria-label="Show fewer cards on preview and share"
                  disabled={profile.cardLimit <= 1}
                  onClick={() => setCardLimit(profile.cardLimit - 1)}
                  className="grid size-7 place-items-center rounded-full text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="size-4" aria-hidden />
                </button>
                <span className="w-6 text-center text-[14px] font-semibold tabular-nums text-[#101828]">{profile.cardLimit}</span>
                <button
                  type="button"
                  aria-label="Show more cards on preview and share"
                  disabled={profile.cardLimit >= 24}
                  onClick={() => setCardLimit(profile.cardLimit + 1)}
                  className="grid size-7 place-items-center rounded-full text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
              </div>
            </div>
        </div>
        <div className="flex w-full shrink-0 xl:w-[387px]">
          <SiteProfileDRail
            edition={edition}
            profile={profile}
            stickyTop={barHeight}
            checklistOpen={checklistOpen}
            onToggleChecklist={() => setChecklistOpen((open) => !open)}
            onJump={(id) => (builtInIds.includes(id) ? go(id) : setEditor(id))}
            onVisitorAlerts={(on) => api.update(siteId, (current) => ({ ...current, visitorAlerts: on }))}
            onShowVisibility={(on) => api.update(siteId, (current) => ({ ...current, showVisibilitySettings: on }))}
            onFlag={(id, on) => api.update(siteId, (current) => ({ ...current, flags: { ...current.flags, [id]: on } }))}
          />
        </div>
      </div>

      {editor === 'cover' ? (
        <CoverEditor
          open
          siteIdentity
          showPreview
          hideWebsite
          tone={profile.coverTone}
          cover={profile.cover}
          onOpenChange={close}
          onSave={(cover, tone) => {
            api.update(siteId, (current) => ({ ...current, cover, coverTone: (tone ?? current.coverTone) as DCoverTone }));
            setEditor(null);
          }}
        />
      ) : null}
      {editor === 'about' ? (
        <AboutUsEditor
          open
          profile={profile}
          onOpenChange={close}
          onSave={(html, facts) => {
            if (!overviewText(html)) return 'Add an introduction before saving.';
            const website = facts.website.trim();
            api.update(siteId, (current) => ({
              ...current,
              aboutHtml: html,
              organisationType: facts.organisationType.trim() || current.organisationType,
              capabilities: { ...current.capabilities, disciplines: facts.disciplines },
              cover: {
                ...current.cover,
                website,
                websiteLabel: website.replace(/^https?:\/\//, '').replace(/\/$/, '') || current.cover.websiteLabel,
                address: facts.headquarters.trim() || current.cover.address,
              },
            }));
            return null;
          }}
        />
      ) : null}
      {editor === 'population' ? (
        <PopulationEditor
          open
          population={profile.population}
          onOpenChange={close}
          onSave={(population) => api.update(siteId, (current) => ({ ...keepSection(current, 'population'), population }))}
        />
      ) : null}
      {editor === 'locations' ? <LocationsDrawer open siteId={siteId} onOpenChange={close} /> : null}
      {editor === 'capabilities' ? (
        <CapabilitiesEditor
          open
          updated={updated}
          profile={profile}
          capabilities={profile.capabilities}
          population={profile.population}
          visibility={profile.visibility.capabilities}
          showVisibility={false}
          onOpenChange={close}
          onSave={(capabilities, visibility, population) =>
            api.update(siteId, (current) => ({
              ...keepSection(current, 'capabilities'),
              capabilities,
              population: population ?? current.population,
              visibility: { ...current.visibility, capabilities: visibility },
            }))
          }
        />
      ) : null}
      {editor === 'staff' ? (
        <StaffDrawer open profile={profile} onOpenChange={close} onSave={(staffHidden) => api.update(siteId, (current) => ({ ...current, staffHidden }))} />
      ) : null}
      {editor === 'opportunities' ? (
        <OpportunitiesEditor
          open
          items={profile.opportunities}
          onOpenChange={close}
          onSave={(opportunities) => api.update(siteId, (current) => ({ ...keepSection(current, 'opportunities'), opportunities }))}
        />
      ) : null}
      {editor === 'placement' ? (
        <PlacementInfoEditor
          open
          updated={updated}
          placement={profile.placement}
          visibility={profile.visibility.placement}
          showVisibility={false}
          onOpenChange={close}
          onSave={(placement, visibility) =>
            api.update(siteId, (current) => ({ ...keepSection(current, 'placement'), placement, visibility: { ...current.visibility, placement: visibility } }))
          }
        />
      ) : null}
      {editor === 'achievements' ? (
        <AchievementsEditor
          open
          updated={updated}
          items={profile.achievements}
          visibility={profile.visibility.achievements}
          showVisibility={false}
          onOpenChange={close}
          onSave={(achievements, visibility) =>
            api.update(siteId, (current) => ({ ...keepSection(current, 'achievements'), achievements, visibility: { ...current.visibility, achievements: visibility } }))
          }
        />
      ) : null}
      {editor === 'contacts' ? (
        <ContactsDrawer open profile={profile} onOpenChange={close} onSave={(contacts) => api.update(siteId, (current) => ({ ...current, contacts }))} />
      ) : null}
      {editor === 'resources' ? (
        <ResourcesEditor
          open
          draft={draft}
          showVisibility={false}
          onOpenChange={close}
          onSave={(resources, visibility) =>
            api.update(siteId, (current) => ({ ...keepSection(current, 'resources'), resources, visibility: { ...current.visibility, resources: visibility } }))
          }
        />
      ) : null}
      {customDraft ? (
        <CustomCardEditor
          key={customDraft.id}
          open
          card={customDraft}
          existing={profile.customCards.some((item) => item.id === customDraft.id)}
          removedSections={profile.removedSections}
          onRestoreSection={(id, withLeo) => {
            review.restore(id, withLeo);
            window.setTimeout(() => go(id), 80);
          }}
          onOpenChange={(open) => !open && setCustomDraft(null)}
          onSave={(card) => {
            if (!card.title.trim()) return 'Add a title before saving.';
            api.update(siteId, (current) => {
              const exists = current.customCards.some((item) => item.id === card.id);
              const next = exists ? current.customCards.map((item) => (item.id === card.id ? card : item)) : [...current.customCards, card];
              return { ...current, customCards: next };
            });
            return null;
          }}
        />
      ) : null}
      <AlertDialog open={Boolean(pendingRemove)} onOpenChange={(open) => !open && setPendingRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove “{pendingRemove?.label}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This card leaves your profile, including preview and shared links. You can undo it right after.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <button
              type="button"
              onClick={() => pendingRemove && removeCard(pendingRemove)}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[6px] bg-[#c62828] px-4 text-[13px] font-semibold text-white hover:bg-[#a31f1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c62828] focus-visible:ring-offset-2"
            >
              <Trash2 className="size-4" aria-hidden />
              Remove card
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <SiteProfileDShareDialog
        open={shareOpen}
        url={shareUrl}
        audience={shareAudience}
        publicAvailable={profile.showVisibilitySettings}
        shown={summary.shown}
        total={summary.total}
        onOpenChange={setShareOpen}
      />
    </div>
  );
}
