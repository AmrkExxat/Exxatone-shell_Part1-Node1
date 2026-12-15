import bedlamLogo from '../../../assets/site-configuration/bedlam-logo.png';

/** Bedlam monogram, name, and teaching-hospital mark. Shared by Basic Details and the published profile. */
export function SiteLogoLockup({ compact = false }: { compact?: boolean }) {
  const markClass = compact ? 'h-14 w-auto object-contain' : 'h-[72px] w-auto object-contain';

  return (
    <div className="inline-flex items-center gap-3" role="img" aria-label="Bedlam Hospital logo, accredited teaching hospital">
      <img src={bedlamLogo} alt="" className={markClass} />
      <div className="min-w-0 leading-none">
        <p className={compact ? 'text-[20px] font-semibold tracking-[-0.02em] text-[#0a5453]' : 'text-[26px] font-semibold tracking-[-0.02em] text-[#0a5453]'}>
          Bedlam
        </p>
        <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4993d2]">Hospital</p>
      </div>
      <div className="h-12 w-px shrink-0 bg-[#e6e8eb]" aria-hidden />
      <div className="flex h-14 w-[58px] shrink-0 flex-col overflow-hidden rounded-[4px] text-center text-white" aria-hidden>
        <div className="flex flex-1 flex-col items-center justify-center bg-[#0a5453] px-1">
          <span className="text-[8px] font-semibold uppercase leading-[10px] tracking-wide">Teaching</span>
          <span className="text-[8px] font-semibold uppercase leading-[10px] tracking-wide">Hospital</span>
        </div>
        <div className="bg-[#4993d2] px-1 py-1 text-[7px] font-semibold uppercase leading-3 tracking-wider">Accredited</div>
      </div>
    </div>
  );
}
