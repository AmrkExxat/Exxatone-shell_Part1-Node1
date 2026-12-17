import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { overviewText, type Visibility } from '../../data/prototype/siteProfile';
import type { DCapabilities, DPopulation, SiteProfileD } from '../../data/prototype/siteProfileD';
import { EditorSheet } from '../site-configuration/site-profile/EditorSheet';
import { drawerSection } from '../site-configuration/site-profile/profileDrawer';
import { profileField } from '../site-configuration/site-profile/profileUi';
import { VisibilitySelector } from '../site-configuration/site-profile/VisibilitySelector';
import { LeoSuggest, LeoWriter } from './LeoAssist';
import { RichTextField } from './RichTextField';

const CURRENT_FIELDS: { key: keyof DCapabilities; label: string; placeholder: string }[] = [
  { key: 'specialties', label: 'Specialties', placeholder: 'Add a specialty' },
  { key: 'disciplines', label: 'Disciplines hosted', placeholder: 'Add a discipline' },
  { key: 'placementTypes', label: 'Placement types', placeholder: 'Add a placement type' },
];

const UPDATED_FIELDS: { key: keyof DCapabilities; label: string; placeholder: string }[] = [
  { key: 'disciplines', label: 'Disciplines', placeholder: 'Add a discipline' },
  { key: 'specialties', label: 'Specialisation Types', placeholder: 'Add a specialisation type' },
  { key: 'placementTypes', label: 'Programme Types', placeholder: 'Add a programme type' },
];

function populationToHtml(population: DPopulation) {
  if (population.summary.includes('<')) return population.summary;
  return [population.summary, ...population.points]
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => `<p>${item.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`)
    .join('');
}

export function CapabilitiesEditor({
  open,
  updated = false,
  profile,
  capabilities,
  population,
  visibility: savedVisibility,
  showVisibility,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  updated?: boolean;
  profile?: SiteProfileD;
  capabilities: DCapabilities;
  population?: DPopulation;
  visibility: Visibility;
  showVisibility: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (capabilities: DCapabilities, visibility: Visibility, population?: DPopulation) => void;
}) {
  const fields = updated ? UPDATED_FIELDS : CURRENT_FIELDS;
  const [value, setValue] = useState<DCapabilities>(capabilities);
  const [populationHtml, setPopulationHtml] = useState(population ? populationToHtml(population) : '');
  const [populationRev, setPopulationRev] = useState(0);
  const [visibility, setVisibility] = useState(savedVisibility);
  const dirty =
    visibility !== savedVisibility ||
    JSON.stringify(value) !== JSON.stringify(capabilities) ||
    (updated && populationHtml !== (population ? populationToHtml(population) : ''));

  function add(key: keyof DCapabilities, item: string) {
    const next = item.trim();
    if (!next) return;
    setValue((current) => (current[key].some((existing) => existing.toLowerCase() === next.toLowerCase()) ? current : { ...current, [key]: [...current[key], next] }));
  }

  return (
    <EditorSheet
      open={open}
      onOpenChange={onOpenChange}
      title={updated ? 'Services and Specialities' : 'Clinical capabilities'}
      description={updated ? 'Disciplines, specialisation types, programme types, and the patients a placement would meet.' : 'Specialties, disciplines, and placement types schools can filter by.'}
      isDirty={dirty}
      onSave={() => {
        onSave(value, visibility, updated ? { summary: populationHtml, points: [] } : undefined);
        onOpenChange(false);
      }}
    >
      {showVisibility ? <VisibilitySelector name={updated ? 'Services and Specialities' : 'Clinical capabilities'} value={visibility} onChange={setVisibility} /> : null}
      <div className={`flex flex-col gap-3 ${showVisibility ? 'mt-3' : ''}`}>
        {fields.map((field) => (
          <div key={field.key} className={drawerSection}>
            <ChipField
              label={field.label}
              placeholder={field.placeholder}
              items={value[field.key]}
              onAdd={(item) => add(field.key, item)}
              onRemove={(item) => setValue((current) => ({ ...current, [field.key]: current[field.key].filter((existing) => existing !== item) }))}
            />
            {field.key === 'specialties' ? <LeoSuggest current={value.specialties} onAccept={(item) => add('specialties', item)} /> : null}
          </div>
        ))}
        {updated && profile ? (
          <div className={drawerSection}>
            <p className="text-[14px] font-semibold text-[#212121]">Patient Population</p>
            <div className="mt-3">
              <LeoWriter
                profile={profile}
                text={overviewText(populationHtml)}
                replace={(html) => {
                  setPopulationHtml(html);
                  setPopulationRev((rev) => rev + 1);
                }}
              />
            </div>
            <div className="mt-3">
              <RichTextField key={populationRev} value={populationHtml} onChange={setPopulationHtml} label="Patient Population" placeholder="Describe the patient population" />
            </div>
          </div>
        ) : null}
      </div>
    </EditorSheet>
  );
}

function ChipField({
  label,
  placeholder,
  items,
  onAdd,
  onRemove,
}: {
  label: string;
  placeholder: string;
  items: string[];
  onAdd: (item: string) => void;
  onRemove: (item: string) => void;
}) {
  const [text, setText] = useState('');
  function commit() {
    onAdd(text);
    setText('');
  }
  return (
    <div>
      <p className="text-[14px] font-semibold text-[#212121]">{label}</p>
      {items.length ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {items.map((item) => (
            <li key={item} className="inline-flex items-center gap-1 rounded-full border border-[#c6c6ca] bg-white py-1 pl-3 pr-1.5 text-[12px] font-medium text-[#3f3f46]">
              {item}
              <button type="button" aria-label={`Remove ${item}`} onClick={() => onRemove(item)} className="grid size-4 place-items-center rounded-full text-[#727279] hover:bg-[#f4f4f5] hover:text-[#101828]">
                <X className="size-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-2 flex items-center gap-2">
        <input
          value={text}
          aria-label={placeholder}
          placeholder={placeholder}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            commit();
          }}
          className={profileField}
        />
        <button
          type="button"
          onClick={commit}
          disabled={!text.trim()}
          className="inline-flex h-10 shrink-0 items-center gap-1 rounded-md border border-[#e5e7eb] bg-white px-3 text-[13px] font-medium text-[#3f51b5] hover:bg-[#f5f6fc] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="size-4" aria-hidden />
          Add
        </button>
      </div>
    </div>
  );
}
