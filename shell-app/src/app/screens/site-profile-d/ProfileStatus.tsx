import { useState, type ReactNode } from 'react';

export { LeoMark } from '../../components/leo/Leo';

/** Leo actions use the component CTA colors, with the Leo mark, so they read as AI. */
export const leoBtn =
  'inline-flex h-9 items-center justify-center gap-2 rounded-[8px] bg-leo-cta px-4 text-[13px] font-semibold text-leo-cta-foreground shadow-[0_1px_2px_color-mix(in_srgb,var(--leo-cta-bg)_28%,transparent)] transition-colors hover:bg-[var(--leo-cta-bg-hover)] active:bg-[var(--leo-cta-bg-active)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

/** Circular slot for the Leo mark. The mark inside should be about two-thirds of this box. */
export const leoBadge =
  'grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-leo-brand to-leo-blob-1 text-leo-cta-foreground';

export function LivePill({ children = 'Live' }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bfe8d3] bg-[#ecfaf3] px-2 py-0.5 text-[11px] font-semibold leading-4 text-[#0f5c3a]">
      <span className="relative flex size-1.5" aria-hidden>
        <span className="absolute inline-flex size-full rounded-full bg-[#11ac78] opacity-60 motion-safe:animate-ping" />
        <span className="relative inline-flex size-1.5 rounded-full bg-[#11ac78]" />
      </span>
      {children}
    </span>
  );
}

export function ProgressRing({ percent, size = 44, label = 'Site profile completion' }: { percent: number; size?: number; label?: string }) {
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const color = percent === 100 ? '#11ac78' : '#fd983c';
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eeeef0" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-[11px] font-semibold tabular-nums text-[#101828]">{percent}%</span>
    </div>
  );
}

export function SectionChips({ labels, max = 3 }: { labels: string[]; max?: number }) {
  const [open, setOpen] = useState(false);
  const shown = open ? labels : labels.slice(0, max);
  const rest = labels.length - max;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Open sections">
      {shown.map((label) => (
        <li key={label} className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#c6c6ca] bg-white px-2 py-0.5 text-[12px] leading-4 text-[#545454]">
          <span className="size-1.5 rounded-full border border-[#8c8c92]" aria-hidden />
          {label}
        </li>
      ))}
      {rest > 0 ? (
        <li>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex items-center rounded-full bg-[#f4f4f5] px-2 py-0.5 text-[12px] leading-4 text-[#3f3f46] hover:bg-[#e8eaf6] hover:text-[#3f51b5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
          >
            {open ? 'Show less' : `+${rest} more`}
          </button>
        </li>
      ) : null}
    </ul>
  );
}
