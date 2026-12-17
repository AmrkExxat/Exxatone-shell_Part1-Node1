import { Check, ChevronDown, ChevronUp, Circle, CircleUser, Eye, Globe, SlidersHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';
import { sectionLabel, type SiteProfileEdition } from '../../data/siteProfileEdition';
import { LeoMark } from './ProfileStatus';
import { Switch } from '../../components/ui/switch';
import {
  activeSections,
  completionPercent,
  completionRows,
  D_LOCKED,
  D_SECTION_LABEL,
  sectionDone,
  type DSection,
  type SiteProfileD,
} from '../../data/prototype/siteProfileD';

const SWITCH = 'data-[state=checked]:bg-[#11ac78] data-[state=unchecked]:bg-[#e4e4e7]';

export function SiteProfileDRail({
  edition = 'current',
  profile,
  stickyTop,
  checklistOpen,
  onToggleChecklist,
  onJump,
  onVisitorAlerts,
  onShowVisibility,
  onFlag,
}: {
  edition?: SiteProfileEdition;
  profile: SiteProfileD;
  stickyTop: number;
  checklistOpen: boolean;
  onToggleChecklist: () => void;
  onJump: (section: DSection) => void;
  onVisitorAlerts: (on: boolean) => void;
  onShowVisibility: (on: boolean) => void;
  onFlag: (section: DSection, on: boolean) => void;
}) {
  const percent = completionPercent(profile);
  const rows = completionRows(profile)
    .filter((row) => edition !== 'next' || row.id !== 'population')
    .map((row) => ({ ...row, label: sectionLabel(row.id, edition, row.label) }));
  const optional = activeSections(profile).filter((id) => !D_LOCKED.includes(id) && (edition !== 'next' || id !== 'population'));
  return (
    <aside className="flex h-full w-full flex-col gap-4" aria-label="Profile settings">
      <section className="rounded-3xl border border-[#cecece] bg-white p-5">
        <div className="flex items-center gap-2.5">
          <CircleUser className="size-[18px] text-[#545454]" aria-hidden />
          <h2 className="text-[15px] font-medium text-[#3f3f46]">Profile Completion</h2>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full border border-[#c6c6ca] bg-[#f4f4f5]" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completion">
            <div className={`h-full rounded-full ${percent === 100 ? 'bg-[#11ac78]' : 'bg-[#fd983c]'}`} style={{ width: `${percent}%` }} />
          </div>
          <span className="text-[12px] text-[#101828]">{percent}%</span>
        </div>
        <button type="button" className="mt-4 flex w-full items-center gap-2 text-left" aria-expanded={checklistOpen} onClick={onToggleChecklist}>
          <LeoMark className="size-5 shrink-0 text-leo-brand" />
          <span className="flex-1 text-[14px] text-[#545454]">{percent === 100 ? 'Your profile is complete.' : 'You are missing out on visibility.'}</span>
          {checklistOpen ? <ChevronUp className="size-5 text-[#545454]" /> : <ChevronDown className="size-5 text-[#545454]" />}
        </button>
        {checklistOpen ? (
          <ul className="mt-4">
            {rows.map((row, index) => (
              <li key={row.id}>
                <button
                  type="button"
                  onClick={() => onJump(row.id)}
                  className={`flex w-full items-center gap-3 border border-[#c6c6ca] px-3 py-2 text-left ${row.done ? 'bg-[#f4f4f5]' : 'bg-white'} ${index > 0 ? '-mt-px' : ''} ${index === 0 ? 'rounded-t-2xl' : ''} ${index === rows.length - 1 ? 'rounded-b-2xl' : ''}`}
                >
                  {row.done ? <Check className="size-5 shrink-0 text-[#11ac78]" aria-hidden /> : <Circle className="size-5 shrink-0 text-[#8c8c92]" aria-hidden />}
                  <span className={`text-[14px] font-medium ${row.done ? 'text-[#616161]' : 'text-[#101828]'}`}>{row.label}</span>
                  <span className="sr-only">{row.done ? ', complete' : ', not complete'}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section
        className="sticky z-20 overflow-y-auto rounded-3xl border border-[#cecece] bg-white p-5"
        style={{ top: stickyTop, maxHeight: `calc(100vh - ${stickyTop}px - 16px)` }}
      >
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal className="size-[18px] text-[#545454]" aria-hidden />
          <h2 className="text-[15px] font-medium text-[#3f3f46]">Your Preferences</h2>
        </div>
        <div className="mt-3 overflow-hidden rounded-2xl border border-[#c6c6ca]">
          <PreferenceRow icon={<Eye className="size-[18px]" aria-hidden />} label="Get Visitor Alerts" checked={profile.visitorAlerts} onChange={onVisitorAlerts} />
          <div className="border-t border-[#c6c6ca] bg-[#dcf2fc] px-3 py-3">
            <div className="flex items-start justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2 text-[14px] font-medium text-[#101828]">
                <Globe className="size-4 shrink-0 text-[#0277bd]" aria-hidden />
                Overall public visibility
              </span>
              <Switch checked={profile.showVisibilitySettings} onCheckedChange={onShowVisibility} aria-label="Overall public visibility" className={SWITCH} />
            </div>
            <p className="mt-1 pl-6 text-[12px] leading-4 text-[#3f3f46]">Enable previewing this site profile outside of Exxat Network, without login as an independent url</p>
          </div>
          {profile.showVisibilitySettings ? (
            <>
              <div className="flex items-center justify-between gap-3 border-t border-[#c6c6ca] bg-white px-3 py-3">
                <span>
                  <span className="block text-[14px] font-medium text-[#101828]">Basic*</span>
                  <span className="mt-0.5 block text-[12px] text-[#8c8c92]">Cover details, About us, Locations.</span>
                </span>
                <Switch checked disabled aria-label="Basic" className="data-[state=checked]:bg-[#c6c6ca]" />
              </div>
              {optional.map((id) => {
                const ready = sectionDone(profile, id);
                return (
                  <div key={id} className="flex items-center justify-between gap-3 border-t border-[#c6c6ca] bg-white px-3 py-3">
                    <span className={`text-[14px] font-medium ${ready ? 'text-[#101828]' : 'text-[#5f6368]'}`}>{sectionLabel(id, edition, D_SECTION_LABEL[id])}</span>
                    <Switch
                      checked={ready && profile.flags[id]}
                      disabled={!ready}
                      onCheckedChange={(on) => onFlag(id, on)}
                      aria-label={ready ? sectionLabel(id, edition, D_SECTION_LABEL[id]) : `${sectionLabel(id, edition, D_SECTION_LABEL[id])}, unavailable until this section is added`}
                      className={ready ? SWITCH : 'cursor-not-allowed disabled:opacity-100 data-[state=unchecked]:bg-[#d4d4d8]'}
                    />
                  </div>
                );
              })}
            </>
          ) : null}
        </div>
      </section>
    </aside>
  );
}

function PreferenceRow({
  icon,
  label,
  checked,
  onChange,
}: {
  icon: ReactNode;
  label: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-2 bg-white px-3 py-3">
      <span className="text-[#424242]">{icon}</span>
      <span className="flex-1 text-[14px] font-medium text-[#101828]">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} className={SWITCH} />
    </div>
  );
}
