import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { Visibility } from '../../data/prototype/siteProfile';
import { D_ACHIEVEMENT_GROUPS, type DAchievement, type DAchievementGroup, type DPlacement, type DPopulation } from '../../data/prototype/siteProfileD';
import { EditorSheet } from '../site-configuration/site-profile/EditorSheet';
import { drawerField, drawerSection } from '../site-configuration/site-profile/profileDrawer';
import { profileLinkAction } from '../site-configuration/site-profile/profileUi';
import { VisibilitySelector } from '../site-configuration/site-profile/VisibilitySelector';

const PLACEMENT_FIELDS: { key: keyof DPlacement; label: string }[] = [
  { key: 'onboarding', label: 'Onboarding requirements' },
  { key: 'rotationLength', label: 'Typical rotation length' },
  { key: 'capacity', label: 'Student capacity per term' },
  { key: 'scheduling', label: 'Scheduling' },
];

export function PlacementInfoEditor({
  open,
  placement,
  visibility: savedVisibility,
  showVisibility,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  placement: DPlacement;
  visibility: Visibility;
  showVisibility: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (placement: DPlacement, visibility: Visibility) => void;
}) {
  const [value, setValue] = useState<DPlacement>(placement);
  const [visibility, setVisibility] = useState(savedVisibility);
  return (
    <EditorSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Placement information"
      description="What schools need to know before they request a placement."
      isDirty={visibility !== savedVisibility || JSON.stringify(value) !== JSON.stringify(placement)}
      onSave={() => {
        onSave(value, visibility);
        onOpenChange(false);
      }}
    >
      {showVisibility ? <VisibilitySelector name="Placement information" value={visibility} onChange={setVisibility} /> : null}
      <div className={`${drawerSection} flex flex-col gap-3 ${showVisibility ? 'mt-3' : ''}`}>
        {PLACEMENT_FIELDS.map((field) => (
          <label key={field.key} className="block text-[13px] font-semibold text-[#212121]">
            {field.label}
            <textarea
              rows={3}
              value={value[field.key]}
              onChange={(event) => setValue((current) => ({ ...current, [field.key]: event.target.value }))}
              className="mt-1 w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 text-[14px] font-normal leading-5 text-[#212121] outline-none focus:border-[#3f51b5]"
            />
          </label>
        ))}
      </div>
    </EditorSheet>
  );
}

export function AchievementsEditor({
  open,
  items,
  visibility: savedVisibility,
  showVisibility,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  items: DAchievement[];
  visibility: Visibility;
  showVisibility: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (items: DAchievement[], visibility: Visibility) => void;
}) {
  const [rows, setRows] = useState<DAchievement[]>(items.length ? items : [blank()]);
  const [visibility, setVisibility] = useState(savedVisibility);
  const [error, setError] = useState('');
  const filled = rows.filter((row) => row.title.trim() || row.source.trim() || row.year.trim());

  function update(id: string, patch: Partial<DAchievement>) {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function save() {
    if (filled.some((row) => !row.title.trim())) {
      setError('Each item needs a title, or remove the row.');
      return;
    }
    onSave(filled, visibility);
    onOpenChange(false);
  }

  return (
    <EditorSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Achievements and honours"
      description="Accreditations, awards, and publications. Each item is a title, source, and year."
      isDirty={visibility !== savedVisibility || JSON.stringify(filled) !== JSON.stringify(items)}
      onSave={save}
    >
      {showVisibility ? <VisibilitySelector name="Achievements and honours" value={visibility} onChange={setVisibility} /> : null}
      <div className={`flex flex-col gap-3 ${showVisibility ? 'mt-3' : ''}`}>
        {rows.map((row, index) => (
          <div key={row.id} className={drawerSection}>
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-[#212121]">Item {index + 1}</p>
              <button type="button" className="text-[12px] font-medium text-[#c62828]" onClick={() => setRows((current) => current.filter((item) => item.id !== row.id))}>
                Remove
              </button>
            </div>
            <label className="mt-2 block text-[12px] text-[#616161]">
              Type
              <select value={row.group} onChange={(event) => update(row.id, { group: event.target.value as DAchievementGroup })} className={drawerField}>
                {D_ACHIEVEMENT_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-2 block text-[12px] text-[#616161]">
              Title
              <input value={row.title} onChange={(event) => update(row.id, { title: event.target.value })} className={drawerField} />
            </label>
            <div className="mt-2 grid grid-cols-[1fr_120px] gap-2">
              <label className="block text-[12px] text-[#616161]">
                Source
                <input value={row.source} onChange={(event) => update(row.id, { source: event.target.value })} className={drawerField} />
              </label>
              <label className="block text-[12px] text-[#616161]">
                Year
                <input value={row.year} inputMode="numeric" onChange={(event) => update(row.id, { year: event.target.value })} className={drawerField} />
              </label>
            </div>
          </div>
        ))}
      </div>
      <button type="button" className={`${profileLinkAction} mt-3`} onClick={() => setRows((current) => [...current, blank()])}>
        <Plus className="size-4" aria-hidden />
        Add item
      </button>
      {error ? (
        <p className="mt-2 text-[13px] text-[#c62828]" role="alert">
          {error}
        </p>
      ) : null}
    </EditorSheet>
  );
}

export function PopulationEditor({
  open,
  population,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  population: DPopulation;
  onOpenChange: (open: boolean) => void;
  onSave: (population: DPopulation) => void;
}) {
  const [summary, setSummary] = useState(population.summary);
  const [points, setPoints] = useState(population.points.length ? population.points : ['']);
  const [draft, setDraft] = useState('');
  const cleaned = points.map((point) => point.trim()).filter(Boolean);
  return (
    <EditorSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Patient population"
      description="Who this site cares for. Each point is one group of patients."
      isDirty={summary !== population.summary || JSON.stringify(cleaned) !== JSON.stringify(population.points)}
      onSave={() => {
        onSave({ summary: summary.trim(), points: cleaned });
        onOpenChange(false);
      }}
    >
      <div className={drawerSection}>
        <label className="block text-[13px] font-semibold text-[#212121]">
          Description
          <textarea rows={4} value={summary} onChange={(event) => setSummary(event.target.value)} className="mt-1 w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 text-[14px] font-normal leading-5 text-[#212121] outline-none focus:border-[#3f51b5]" />
        </label>
        <div className="mt-3 flex flex-col gap-2">
          {points.map((point, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                aria-label={`Point ${index + 1}`}
                value={point}
                onChange={(event) => setPoints((current) => current.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))}
                className={`${drawerField} min-w-0 flex-1`}
              />
              <button type="button" className="shrink-0 text-[12px] font-medium text-[#c62828]" onClick={() => setPoints((current) => current.filter((_, itemIndex) => itemIndex !== index))}>
                Remove
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <input
            value={draft}
            aria-label="Add a point"
            placeholder="Add a group of patients"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              if (!draft.trim()) return;
              setPoints((current) => [...current.filter((point) => point.trim()), draft.trim()]);
              setDraft('');
            }}
            className={drawerField}
          />
          <button
            type="button"
            className={`${profileLinkAction} shrink-0`}
            onClick={() => {
              if (!draft.trim()) return;
              setPoints((current) => [...current.filter((point) => point.trim()), draft.trim()]);
              setDraft('');
            }}
          >
            <Plus className="size-4" aria-hidden />
            Add
          </button>
        </div>
      </div>
    </EditorSheet>
  );
}

function blank(): DAchievement {
  return { id: `achievement-${Date.now()}-${Math.round(Math.random() * 1000)}`, group: 'Accreditations', title: '', source: '', year: '' };
}
