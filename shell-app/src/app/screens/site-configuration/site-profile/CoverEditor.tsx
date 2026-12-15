import { useState } from 'react';
import bedlamLogo from '../../../../assets/site-configuration/bedlam-logo.png';
import campusBanner from '../../../../assets/site-configuration/campus-banner.jpg';
import uploadCloudIcon from '../../../../assets/site-configuration/icon-upload-cloud.svg';
import type { CoverBanner, ProfileCover } from '../../../data/prototype/siteProfile';
import { EditorSheet } from './EditorSheet';
import { FileChooser } from './FileChooser';
import { drawerSection } from './profileDrawer';
import { profileField, profileFieldLabel } from './profileUi';

const BANNERS: { id: CoverBanner; label: string; className: string }[] = [
  { id: 'harbor', label: 'Harbor', className: 'bg-gradient-to-r from-[#0a5453] to-[#4993d2]' },
  { id: 'clinic', label: 'Clinic', className: 'bg-gradient-to-br from-[#0e3a4d] to-[#7eb6e0]' },
  { id: 'campus', label: 'Campus', className: 'bg-gradient-to-r from-[#123524] to-[#3d8b6e]' },
];

/** The site-profile cover: the same hues, washed with white so the panel reads lighter. */
export const SOFT_COVER =
  'linear-gradient(100deg, rgba(255,255,255,0.62), rgba(255,255,255,0.34)), linear-gradient(25deg, #f86faf 21%, #f7b8a1 44%, #eddb92 66%, #a4d2f4 88%)';

export function CoverBackdrop({
  cover,
  tone,
  className = '',
  light = false,
}: {
  cover: ProfileCover;
  tone: 'soft' | 'banner';
  className?: string;
  /** Extra white wash so dark banner hues stay readable behind the cover text. */
  light?: boolean;
}) {
  const photo = tone === 'banner' ? cover.bannerImage || (cover.banner === 'campus' ? campusBanner : '') : '';
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {photo ? (
        <img src={photo} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <div className={`absolute inset-0 ${tone === 'banner' ? bannerClass(cover.banner) : ''}`} style={tone === 'soft' ? { backgroundImage: SOFT_COVER } : undefined} />
      )}
      {photo ? <div className="absolute inset-0 bg-white/15" /> : tone === 'banner' ? <div className={`absolute inset-0 ${light ? 'bg-white/55' : 'bg-white/35'}`} /> : null}
      <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent" />
    </div>
  );
}

export function CoverEditor({
  open,
  cover,
  onOpenChange,
  onSave,
  siteIdentity = false,
  showPreview = false,
  tone = 'banner',
  hideWebsite = false,
}: {
  open: boolean;
  cover: ProfileCover;
  onOpenChange: (open: boolean) => void;
  onSave: (cover: ProfileCover, tone?: 'soft' | 'banner') => void;
  siteIdentity?: boolean;
  /** Adds the soft gradient swatch and saves which look is active. */
  showPreview?: boolean;
  tone?: 'soft' | 'banner';
  /** The website is edited elsewhere, so the cover form leaves it out. */
  hideWebsite?: boolean;
}) {
  const [look, setLook] = useState<'soft' | 'banner'>(tone);
  const [draft, setDraft] = useState<ProfileCover>({ ...cover, logoImage: cover.logoImage ?? '', ein: cover.ein ?? '' });
  const [bannerFileName, setBannerFileName] = useState('');
  const [error, setError] = useState('');

  function set<K extends keyof ProfileCover>(key: K, value: ProfileCover[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function save() {
    if (!draft.name.trim() || !draft.address.trim()) {
      setError('Enter the site name and address.');
      return;
    }
    const website = draft.website.trim();
    const websiteLabel = website.replace(/^https?:\/\//, '').replace(/\/$/, '') || draft.websiteLabel;
    onSave({ ...draft, name: draft.name.trim(), ein: draft.ein.trim(), website, websiteLabel, bannerImage: look === 'soft' ? '' : draft.bannerImage }, showPreview ? look : undefined);
    onOpenChange(false);
  }

  return (
    <EditorSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Cover"
      description={hideWebsite ? 'The cover background, and the name, alias, EIN, address, and primary contact beside it.' : 'The photo on the right of the cover, and the name, alias, address, website, and primary contact beside it.'}
      isDirty={look !== tone || JSON.stringify(draft) !== JSON.stringify({ ...cover, logoImage: cover.logoImage ?? '', ein: cover.ein ?? '' })}
      onSave={save}
    >
      <div className={drawerSection}>
      {siteIdentity ? (
        <div>
          <p className={profileFieldLabel}>Site logo</p>
          <img src={draft.logoImage || bedlamLogo} alt="" className="mt-2 h-16 w-16 object-contain" />
          <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-[8px] border border-dashed border-[#3f51b5] bg-[#f5f6fc] px-3 py-2.5">
            <img src={uploadCloudIcon} alt="" className="size-5 shrink-0" aria-hidden />
            <span>
              <span className="block text-[14px] font-semibold leading-5 text-[#3f51b5]">Upload a file</span>
              <span className="block text-[12px] font-medium leading-4 text-[#4a5565]">PNG, JPG, GIF up to 10MB</span>
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (!file) return;
                if (file.size > 10_000_000) {
                  setError('Use a logo under 10 MB.');
                  return;
                }
                setError('');
                const reader = new FileReader();
                reader.onload = () => set('logoImage', String(reader.result ?? ''));
                reader.readAsDataURL(file);
              }}
            />
          </label>
        </div>
      ) : null}
      <fieldset className={siteIdentity ? 'mt-4' : undefined}>
        <legend className={profileFieldLabel}>Banner</legend>
        <div className="mt-2 flex gap-2">
          {showPreview ? (
            <button
              type="button"
              aria-pressed={look === 'soft'}
              className={`h-12 flex-1 rounded-[6px] ring-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] ${look === 'soft' ? 'ring-2 ring-[#3f51b5]' : ''}`}
              style={{ backgroundImage: SOFT_COVER }}
              onClick={() => {
                setBannerFileName('');
                setLook('soft');
                setDraft((current) => ({ ...current, bannerImage: '' }));
              }}
            >
              <span className="sr-only">Soft</span>
            </button>
          ) : null}
          {BANNERS.map((banner) => {
            const selected = look === 'banner' && draft.banner === banner.id && !draft.bannerImage;
            const photo = siteIdentity && banner.id === 'campus';
            return (
              <button
                key={banner.id}
                type="button"
                aria-pressed={selected}
                className={`h-12 flex-1 overflow-hidden rounded-[6px] ring-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] ${photo ? '' : banner.className} ${selected ? 'ring-2 ring-[#3f51b5]' : ''}`}
                onClick={() => {
                  setBannerFileName('');
                  setLook('banner');
                  setDraft((current) => ({ ...current, banner: banner.id, bannerImage: '' }));
                }}
              >
                {photo ? <img src={campusBanner} alt="" className="h-full w-full object-cover" /> : null}
                <span className="sr-only">{banner.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-4">
        <p className={profileFieldLabel}>Or upload a banner image</p>
        <FileChooser
          accept="image/png,image/jpeg,image/webp"
          fileName={bannerFileName}
          onFile={(file) => {
            if (file.size > 1_500_000) {
              setError('Use an image under 1.5 MB.');
              return;
            }
            setError('');
            setLook('banner');
            setBannerFileName(file.name);
            const reader = new FileReader();
            reader.onload = () => set('bannerImage', String(reader.result ?? ''));
            reader.readAsDataURL(file);
          }}
        />
      </div>
      {draft.bannerImage ? <img src={draft.bannerImage} alt="" className="mt-2 h-16 w-full rounded-[6px] object-cover" /> : null}
      <div className="mt-4 flex flex-col gap-3">
        <label className={profileFieldLabel}>
          Name
          <input className={`${profileField} mt-1`} value={draft.name} onChange={(event) => set('name', event.target.value)} />
        </label>
        <label className={profileFieldLabel}>
          Alias
          <input className={`${profileField} mt-1`} value={draft.alias} onChange={(event) => set('alias', event.target.value)} />
        </label>
        {siteIdentity ? (
          <label className={profileFieldLabel}>
            EIN
            <input className={`${profileField} mt-1`} value={draft.ein} onChange={(event) => set('ein', event.target.value)} />
          </label>
        ) : null}
        <label className={profileFieldLabel}>
          Address
          <input className={`${profileField} mt-1`} value={draft.address} onChange={(event) => set('address', event.target.value)} />
        </label>
        {hideWebsite ? null : (
          <label className={profileFieldLabel}>
            Website
            <input className={`${profileField} mt-1`} value={draft.website} onChange={(event) => set('website', event.target.value)} />
          </label>
        )}
        <label className={profileFieldLabel}>
          Primary contact
          <input className={`${profileField} mt-1`} value={draft.contactName} onChange={(event) => set('contactName', event.target.value)} />
        </label>
        <label className={profileFieldLabel}>
          Phone
          <input className={`${profileField} mt-1`} value={draft.contactPhone} onChange={(event) => set('contactPhone', event.target.value)} />
        </label>
      </div>
      </div>
      {error ? (
        <p className="mt-2 text-[13px] leading-5 text-[#c62828]" role="alert">
          {error}
        </p>
      ) : null}
    </EditorSheet>
  );
}

export function bannerClass(banner: CoverBanner) {
  return BANNERS.find((item) => item.id === banner)?.className ?? BANNERS[0].className;
}
