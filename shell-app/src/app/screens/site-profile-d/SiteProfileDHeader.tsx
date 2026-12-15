import { Camera, ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import bedlamLogo from '../../../assets/site-configuration/bedlam-logo.png';
import type { SiteProfileD } from '../../data/prototype/siteProfileD';
import { CoverBackdrop } from '../site-configuration/site-profile/CoverEditor';

function occupiedHeight(mode: 'current' | 'compact' | 'full' = 'current') {
  const bar = document.getElementById('d-profile-bar')?.getBoundingClientRect().height ?? 0;
  const cover = document.getElementById('d-cover');
  if (!cover) return bar;
  const height = cover.getBoundingClientRect().height;
  const compactNow = cover.querySelector('img')?.classList.contains('size-9') ?? false;
  const details = cover.querySelector('[class*="grid-rows"]')?.getBoundingClientRect().height ?? 0;
  if (mode === 'compact' && !compactNow) return bar + Math.max(100, height - details - 84);
  if (mode === 'full' && compactNow) return bar + height + 84 + Math.max(details, 96);
  return bar + height;
}

/** Tracks the section under the sticky cover inside the nearest `<main>` scroller. */
export function useSectionTabs(ids: string[]) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | undefined>(ids[0]);
  const lockUntil = useRef(0);
  const key = ids.join('|');

  useEffect(() => {
    const scroller = rootRef.current?.closest('main');
    if (!scroller) return;
    const onScroll = () => {
      if (Date.now() < lockUntil.current) return;
      const line = scroller.getBoundingClientRect().top + occupiedHeight() + 24;
      let current = ids[0];
      for (const id of ids) {
        const element = document.getElementById(`d-section-${id}`);
        if (element && element.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    onScroll();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  function go(id: string) {
    setActive(id);
    lockUntil.current = Date.now() + 900;
    const scroller = rootRef.current?.closest('main');
    const section = document.getElementById(`d-section-${id}`);
    if (!scroller || !section) return;
    const raw = section.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    const mode = raw > 40 ? 'compact' : raw < -40 ? 'full' : 'current';
    const delta = raw - occupiedHeight(mode) - 12;
    scroller.scrollBy({ top: delta, behavior: 'smooth' });
  }

  return { rootRef, active: active && ids.includes(active) ? active : ids[0], go };
}

export function SiteProfileDHeader({
  profile,
  tabs,
  active,
  editing,
  compact = false,
  onTab,
  onEditCover,
}: {
  profile: SiteProfileD;
  tabs: { id: string; label: string }[];
  active: string | undefined;
  editing: boolean;
  /** Scroll-down state: logo, title, and cover background only. */
  compact?: boolean;
  onTab: (id: string) => void;
  onEditCover: () => void;
}) {
  const { cover } = profile;
  const rowRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState({ left: false, right: false });

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const measure = () => {
      setOverflow({
        left: row.scrollLeft > 2,
        right: row.scrollLeft + row.clientWidth < row.scrollWidth - 2,
      });
    };
    measure();
    row.addEventListener('scroll', measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => {
      row.removeEventListener('scroll', measure);
      observer.disconnect();
    };
  }, [tabs]);

  function nudge(direction: number) {
    rowRef.current?.scrollBy({ left: direction * 160, behavior: 'smooth' });
  }

  const showArrows = editing && (overflow.left || overflow.right);
  const fullCover = profile.coverTone === 'soft' || (profile.coverTone === 'banner' && !profile.cover.bannerImage && profile.cover.banner === 'harbor');

  return (
    <header className="relative overflow-hidden rounded-[24px] border border-[#cecece] bg-white">
      {editing ? (
        <div className={`absolute right-6 z-10 flex items-center gap-1 ${compact ? 'top-3' : 'top-[26px]'}`}>
          <button
            type="button"
            aria-label="Edit site details"
            onClick={onEditCover}
            className="grid size-8 place-items-center rounded-full border border-[#e6e6e6] bg-white text-[#3f3f46] shadow-sm hover:bg-[#f4f4f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
          >
            <Pencil className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}
      <div className="relative z-0 flex">
        {fullCover ? (
          <div className="absolute inset-0">
            <CoverBackdrop cover={cover} tone={profile.coverTone} light={profile.coverTone === 'banner'} className="size-full" />
          </div>
        ) : null}
        <div className={`relative flex min-w-0 flex-1 transition-[padding,gap] duration-300 ease-out ${compact ? 'items-center gap-3 px-5 py-3' : 'items-start gap-4 px-8 py-7'}`}>
          <div className="relative shrink-0">
            <img src={cover.logoImage || bedlamLogo} alt={`${cover.name} logo`} className={`object-contain transition-[width,height] duration-300 ease-out ${compact ? 'size-9' : 'size-[88px]'}`} />
            {editing && !compact ? (
              <button
                type="button"
                aria-label="Change logo"
                onClick={onEditCover}
                className="absolute bottom-0 right-0 grid size-7 place-items-center rounded-full border border-[#c6c6ca] bg-white text-[#3f3f46] shadow-sm hover:bg-[#f4f4f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
              >
                <Camera className="size-3.5" aria-hidden />
              </button>
            ) : null}
          </div>
          <div className={`min-w-0 flex-1 ${editing && fullCover ? 'pr-12' : ''}`}>
            <h1 className={`font-bold text-black transition-[font-size,line-height] duration-300 ${compact ? 'text-[16px] leading-6' : 'text-[20px] leading-7'}`}>{cover.name}</h1>
            <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${compact ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`}>
              <div className="min-h-0 overflow-hidden">
                {cover.alias ? (
                  <p className="mt-1.5">
                    <span className="inline-flex rounded-full border border-[#c6c6ca] bg-white px-2 py-0.5 text-[12px] leading-4 text-[#3f3f46]">Alias: {cover.alias}</span>
                  </p>
                ) : null}
                {cover.ein ? (
                  <p className="mt-1.5 text-[14px] leading-5 text-[#101828]">
                    EIN <span className="font-semibold">{cover.ein}</span>
                  </p>
                ) : null}
                {cover.address ? <p className="mt-1 text-[14px] leading-5 text-[#545454]">{cover.address}</p> : null}
                {cover.contactName || cover.contactPhone ? (
                  <p className="mt-1.5 text-[14px] leading-5">
                    {cover.contactName ? <span className="font-medium text-[#101828]">{cover.contactName}</span> : null}
                    {cover.contactPhone ? <span className="ml-2 text-[#727279]">{cover.contactPhone}</span> : null}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
        {fullCover ? null : <CoverBackdrop cover={cover} tone={profile.coverTone} className="hidden w-[36%] shrink-0 sm:block" />}
      </div>

      <nav aria-label="Profile sections" className="flex items-center gap-2 border-b border-[#c6c6ca] px-6">
        {showArrows ? (
          <ArrowButton label="Show previous tabs" disabled={!overflow.left} onClick={() => nudge(-1)}>
            <ChevronLeft className="size-4" aria-hidden />
          </ArrowButton>
        ) : null}
        <div ref={rowRef} className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((tab) => {
            const on = tab.id === active;
            return (
              <button
                key={tab.id}
                type="button"
                data-tab={tab.id}
                aria-current={on ? 'true' : undefined}
                onClick={() => onTab(tab.id)}
                className={`relative h-8 shrink-0 whitespace-nowrap rounded-t-[6px] px-2 text-[12px] leading-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3f51b5] ${
                  on ? 'bg-[#f4f4f5] font-semibold text-[#18181b] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[#18181b]' : 'font-medium text-[#545454] hover:text-[#18181b]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        {showArrows ? (
          <ArrowButton label="Show next tabs" disabled={!overflow.right} onClick={() => nudge(1)}>
            <ChevronRight className="size-4" aria-hidden />
          </ArrowButton>
        ) : null}
      </nav>
    </header>
  );
}

function ArrowButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="mb-1 grid size-6 shrink-0 place-items-center rounded-full border border-[#c6c6ca] bg-white text-[#3f3f46] hover:bg-[#f4f4f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}
