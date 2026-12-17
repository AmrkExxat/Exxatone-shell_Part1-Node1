import { Check, Plus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { LeoMark } from './ProfileStatus';
import { prototypeSite } from '../../data/prototype/site';
import { SITE_LOCATIONS } from '../../data/prototype/siteLocations';
import { includedDContacts, type SiteProfileD } from '../../data/prototype/siteProfileD';

export type LeoTone = 'professional' | 'welcoming' | 'concise';

const TONES: { id: LeoTone; label: string }[] = [
  { id: 'professional', label: 'Professional' },
  { id: 'welcoming', label: 'Welcoming' },
  { id: 'concise', label: 'Concise' },
];

const PILL =
  'inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--leo-brand)_32%,white)] bg-gradient-to-r from-[color-mix(in_srgb,var(--leo-brand)_8%,white)] to-[color-mix(in_srgb,var(--leo-blob-1)_16%,white)] px-3 py-1 text-[13px] font-semibold text-leo-brand hover:from-[color-mix(in_srgb,var(--leo-brand)_14%,white)] hover:to-[color-mix(in_srgb,var(--leo-blob-1)_24%,white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)]';

function Beta() {
  return <span className="rounded-[4px] bg-leo-cta px-1 text-[10px] font-bold leading-4 tracking-wide text-leo-cta-foreground">BETA</span>;
}

function listText(items: string[]) {
  const clean = items.map((item) => item.trim()).filter(Boolean);
  if (clean.length <= 1) return clean[0] ?? '';
  return `${clean.slice(0, -1).join(', ')} and ${clean[clean.length - 1]}`;
}

function paragraphs(lines: string[]) {
  return lines.map((line) => `<p>${line}</p>`).join('');
}

export function leoDraft(profile: SiteProfileD, tone: LeoTone) {
  const name = profile.cover.name;
  const kind = profile.organisationType.toLowerCase();
  const city = prototypeSite.city;
  const count = SITE_LOCATIONS.length;
  const disciplines = listText(profile.capabilities.disciplines).toLowerCase() || 'clinical';
  const specialties = listText(profile.capabilities.specialties).toLowerCase() || 'several specialties';
  const email = includedDContacts(profile)[0]?.email ?? prototypeSite.replyTo;
  if (tone === 'welcoming') {
    return paragraphs([
      `Welcome to ${name}! We are a ${kind} in ${city}, and we love helping the next generation of clinicians grow.`,
      `Students in ${disciplines} join our ${specialties} teams, learn alongside a dedicated preceptor, and see real patient care from day one.`,
      `Have a question about placements? Write to us at ${email}. We are happy to help.`,
    ]);
  }
  if (tone === 'concise') {
    return paragraphs([
      `${name} is a ${kind} in ${city} with ${count} locations.`,
      `We host ${disciplines} students in ${specialties}.`,
      `Placement questions: ${email}.`,
    ]);
  }
  return paragraphs([
    `${name} is a ${kind} in ${city}, with ${count} locations across the region. Clinical placements run across ${specialties}.`,
    `We host ${disciplines} students. Each placement has a named preceptor, and onboarding, schedules, and evaluations are managed in Exxat One.`,
    `Schools can reach the clinical education office at ${email} for placement requests and onboarding questions.`,
  ]);
}

const TIGHTEN: [RegExp, string][] = [
  [/\bin order to\b/gi, 'to'],
  [/\bis able to\b/gi, 'can'],
  [/\bare able to\b/gi, 'can'],
  [/\ba lot of\b/gi, 'many'],
  [/\bat this point in time\b/gi, 'now'],
  [/\bdue to the fact that\b/gi, 'because'],
  [/\bvery\s+/gi, ''],
  [/\breally\s+/gi, ''],
  [/\bbasically\s+/gi, ''],
];

function sentences(text: string) {
  return (text.match(/[^.!?]+[.!?]*/g) ?? [])
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .map((sentence) => {
      const capped = sentence.charAt(0).toUpperCase() + sentence.slice(1);
      return /[.!?]$/.test(capped) ? capped : `${capped}.`;
    });
}

function grouped(items: string[], size: number) {
  const groups: string[] = [];
  for (let index = 0; index < items.length; index += size) groups.push(items.slice(index, index + size).join(' '));
  return groups;
}

export function leoImprove(text: string, tone: LeoTone) {
  let next = text;
  TIGHTEN.forEach(([pattern, replacement]) => {
    next = next.replace(pattern, replacement);
  });
  next = next.replace(/\s+/g, ' ').trim();
  const list = sentences(next);
  if (tone === 'welcoming' && list.length && !/^welcome/i.test(list[0])) list.unshift(`Welcome to ${prototypeSite.name}.`);
  return paragraphs(grouped(list, tone === 'concise' ? 2 : 3));
}

export function leoShorten(text: string) {
  const list = sentences(text);
  const total = text.split(/\s+/).filter(Boolean).length;
  const kept: string[] = [];
  let words = 0;
  for (const sentence of list) {
    if (kept.length >= 2 && words >= total * 0.5) break;
    kept.push(sentence);
    words += sentence.split(/\s+/).length;
  }
  return paragraphs(grouped(kept, 2));
}

export function LeoWriter({ profile, text, replace }: { profile: SiteProfileD; text: string; replace: (html: string) => void }) {
  const [open, setOpen] = useState(false);
  const [tone, setTone] = useState<LeoTone>('professional');
  const [note, setNote] = useState('');
  const hasText = text.trim().length > 0;

  function run(label: string, html: string) {
    replace(html);
    setNote(`${label} applied. Review the text, then click Save to keep it.`);
  }

  return (
    <div>
      <button type="button" className={PILL} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <LeoMark className="size-5 text-leo-brand" />
        Write with Leo
        <Beta />
      </button>
      {open ? (
        <div className="mt-2 rounded-[12px] border border-[color-mix(in_srgb,var(--leo-brand)_28%,white)] bg-[color-mix(in_srgb,var(--leo-brand)_4%,white)] p-3" role="region" aria-label="Write with Leo">
          <p className="text-[12px] leading-4 text-[color-mix(in_srgb,var(--leo-brand)_38%,#3f3f46)]">Leo writes from this site's details. Nothing is saved until you click Save.</p>
          <fieldset className="mt-3">
            <legend className="text-[12px] font-semibold text-[#3f3f46]">Tone</legend>
            <div className="mt-1.5 inline-flex rounded-full border border-[#e4e1e6] bg-white p-0.5">
              {TONES.map((option) => (
                <label
                  key={option.id}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium ${tone === option.id ? 'bg-leo-cta text-leo-cta-foreground' : 'text-[#545454] hover:text-[#101828]'}`}
                >
                  <input type="radio" name="leo-tone" value={option.id} checked={tone === option.id} onChange={() => setTone(option.id)} className="sr-only" />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-3 flex flex-wrap gap-2">
            <LeoAction onClick={() => run('Draft', leoDraft(profile, tone))}>Draft</LeoAction>
            <LeoAction disabled={!hasText} onClick={() => run('Improve', leoImprove(text, tone))}>
              Improve
            </LeoAction>
            <LeoAction disabled={!hasText} onClick={() => run('Shorten', leoShorten(text))}>
              Shorten
            </LeoAction>
          </div>
          {note ? (
            <p className="mt-2 flex items-center gap-1 text-[12px] text-[#1b5e20]" role="status">
              <Check className="size-3.5" aria-hidden />
              {note}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function LeoAction({ disabled = false, onClick, children }: { disabled?: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-8 items-center rounded-[6px] border border-[color-mix(in_srgb,var(--leo-brand)_32%,white)] bg-white px-3 text-[12px] font-semibold text-leo-brand hover:bg-[color-mix(in_srgb,var(--leo-brand)_8%,white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

/** Specialties found in the site's own departments and units. */
export function specialtySuggestions() {
  const counts = new Map<string, number>();
  SITE_LOCATIONS.forEach((location) => {
    const names = new Set<string>();
    location.departments.forEach((department) => {
      if (department.name !== 'Nursing') names.add(department.name);
      if (department.units.some((unit) => unit.name === 'Step-down')) names.add('Step-down care');
    });
    names.forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1));
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, locations]) => ({ name, locations }));
}

export function LeoSuggest({ current, onAccept }: { current: string[]; onAccept: (item: string) => void }) {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const all = useMemo(specialtySuggestions, []);
  const have = new Set(current.map((item) => item.toLowerCase()));
  const list = all.filter((item) => !have.has(item.name.toLowerCase()) && !dismissed.includes(item.name));

  return (
    <div className="mt-3 border-t border-[#f0eef1] pt-3">
      <button type="button" className={PILL} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <LeoMark className="size-5 text-leo-brand" />
        Suggest with Leo
        <Beta />
      </button>
      {open ? (
        <div className="mt-2 rounded-[12px] border border-[color-mix(in_srgb,var(--leo-brand)_28%,white)] bg-[color-mix(in_srgb,var(--leo-brand)_4%,white)] p-3" role="region" aria-label="Leo suggestions">
          <p className="text-[12px] leading-4 text-[color-mix(in_srgb,var(--leo-brand)_38%,#3f3f46)]">Based on departments configured at {prototypeSite.name}.</p>
          {list.length ? (
            <ul className="mt-2 flex flex-col gap-2">
              {list.map((item) => (
                <li key={item.name} className="flex items-center gap-2 rounded-[8px] border border-[#e4e1e6] bg-white px-3 py-2">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-[#101828]">{item.name}</span>
                    <span className="block text-[11px] text-[#727279]">
                      Found at {item.locations} {item.locations === 1 ? 'location' : 'locations'}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Add ${item.name}`}
                    onClick={() => onAccept(item.name)}
                    className="inline-flex h-7 items-center gap-1 rounded-[6px] bg-leo-cta px-2 text-[12px] font-semibold text-leo-cta-foreground hover:bg-[var(--leo-cta-bg-hover)]"
                  >
                    <Plus className="size-3.5" aria-hidden />
                    Add
                  </button>
                  <button
                    type="button"
                    aria-label={`Dismiss ${item.name}`}
                    onClick={() => setDismissed((value) => [...value, item.name])}
                    className="grid size-7 place-items-center rounded-[6px] text-[#727279] hover:bg-[#f4f4f5]"
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[12px] text-[#545454]">No more suggestions. Every department specialty is already listed.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
