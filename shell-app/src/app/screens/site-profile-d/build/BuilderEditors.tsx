import { overviewText } from '../../../data/prototype/siteProfile';
import { toSiteProfileDraft, type DCoverTone, type DSection, type SiteProfileD } from '../../../data/prototype/siteProfileD';
import { ContactsEditor } from '../../site-configuration/site-profile/ContactsEditor';
import { CoverEditor } from '../../site-configuration/site-profile/CoverEditor';
import { ResourcesEditor } from '../../site-configuration/site-profile/ResourcesEditor';
import { OpportunitiesEditor } from '../OpportunitiesSection';
import { StaffDrawer } from '../StaffSection';
import { CapabilitiesEditor } from '../CapabilitiesEditor';
import { AchievementsEditor, PlacementInfoEditor, PopulationEditor } from '../PlacementInfoEditor';
import { AboutUsEditor } from '../SiteProfileDSections';
import type { ReviewKey } from '../../../data/prototype/leoBuilder';

export function BuilderEditors({
  editor,
  profile,
  onOpenChange,
  onProfile,
}: {
  editor: ReviewKey | null;
  profile: SiteProfileD;
  onOpenChange: (open: boolean) => void;
  onProfile: (next: SiteProfileD, key: ReviewKey) => void;
}) {
  const close = (open: boolean) => !open && onOpenChange(false);
  const draft = toSiteProfileDraft(profile);
  if (editor === 'cover') {
    return (
      <CoverEditor
        open
        siteIdentity
        showPreview
        hideWebsite
        tone={profile.coverTone}
        cover={profile.cover}
        onOpenChange={close}
        onSave={(cover, tone) => onProfile({ ...profile, cover, coverTone: (tone ?? profile.coverTone) as DCoverTone }, 'cover')}
      />
    );
  }
  if (editor === 'about') {
    return (
      <AboutUsEditor
        open
        profile={profile}
        onOpenChange={close}
        onSave={(html, facts) => {
          if (!overviewText(html)) return 'Add an introduction before saving.';
          const website = facts.website.trim();
          onProfile(
            {
              ...profile,
              aboutHtml: html,
              organisationType: facts.organisationType.trim() || profile.organisationType,
              capabilities: { ...profile.capabilities, disciplines: facts.disciplines },
              cover: {
                ...profile.cover,
                website,
                websiteLabel: website.replace(/^https?:\/\//, '').replace(/\/$/, '') || profile.cover.websiteLabel,
                address: facts.headquarters.trim() || profile.cover.address,
              },
            },
            'about',
          );
          return null;
        }}
      />
    );
  }
  if (editor === 'population') {
    return <PopulationEditor open population={profile.population} onOpenChange={close} onSave={(population) => onProfile({ ...profile, population }, 'population')} />;
  }
  if (editor === 'capabilities') {
    return (
      <CapabilitiesEditor
        open
        capabilities={profile.capabilities}
        visibility={profile.visibility.capabilities}
        showVisibility={false}
        onOpenChange={close}
        onSave={(capabilities, visibility) => onProfile({ ...profile, capabilities, visibility: { ...profile.visibility, capabilities: visibility } }, 'capabilities')}
      />
    );
  }
  if (editor === 'placement') {
    return (
      <PlacementInfoEditor
        open
        placement={profile.placement}
        visibility={profile.visibility.placement}
        showVisibility={false}
        onOpenChange={close}
        onSave={(placement, visibility) => onProfile({ ...profile, placement, visibility: { ...profile.visibility, placement: visibility } }, 'placement')}
      />
    );
  }
  if (editor === 'staff') {
    return <StaffDrawer open profile={profile} onOpenChange={close} onSave={(staffHidden) => onProfile({ ...profile, staffHidden }, 'staff')} />;
  }
  if (editor === 'opportunities') {
    return (
      <OpportunitiesEditor
        open
        items={profile.opportunities}
        onOpenChange={close}
        onSave={(opportunities) => onProfile({ ...profile, opportunities }, 'opportunities')}
      />
    );
  }
  if (editor === 'achievements') {
    return (
      <AchievementsEditor
        open
        items={profile.achievements}
        visibility={profile.visibility.achievements}
        showVisibility={false}
        onOpenChange={close}
        onSave={(achievements, visibility) => onProfile({ ...profile, achievements, visibility: { ...profile.visibility, achievements: visibility } }, 'achievements')}
      />
    );
  }
  if (editor === 'contacts') {
    return (
      <ContactsEditor
        open
        draft={draft}
        showVisibility={false}
        onOpenChange={close}
        onSave={(contacts, visibility) => onProfile({ ...profile, contacts, visibility: { ...profile.visibility, contacts: visibility } }, 'contacts')}
      />
    );
  }
  if (editor === 'resources') {
    return (
      <ResourcesEditor
        open
        draft={draft}
        showVisibility={false}
        onOpenChange={close}
        onSave={(resources, visibility) => onProfile({ ...profile, resources, visibility: { ...profile.visibility, resources: visibility } }, 'resources')}
      />
    );
  }
  return null;
}
