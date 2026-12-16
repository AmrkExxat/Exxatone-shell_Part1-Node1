import { Database } from 'lucide-react';
import { D_SECTION_LABEL, type DSection } from '../../data/prototype/siteProfileD';

const COPY: Partial<Record<DSection, string>> = {
  locations: 'Fetched from Exxat system data. Choose which locations appear on this profile.',
  contacts: 'Fetched from Exxat system data. Choose which contacts appear on this profile.',
};

/** Replaces the Leo nudge on sections whose content comes from Exxat records. Edit page only. */
export function SystemSourceStrip({ section }: { section: DSection }) {
  return (
    <div role="note" aria-label={`${D_SECTION_LABEL[section]} source`} className="flex items-center gap-2 border-t border-[#eeeef0] bg-[#f8f8fa] px-6 py-2.5">
      <Database className="size-4 shrink-0 text-[#727279]" aria-hidden />
      <p className="min-w-0 flex-1 text-[13px] leading-5 text-[#545454]">{COPY[section]}</p>
    </div>
  );
}
