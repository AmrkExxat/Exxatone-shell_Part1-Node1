import { BriefcaseBusiness, CalendarRange, Clock, Eye, LayoutGrid, MapPin, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { activeSiteLocations } from '../../data/prototype/siteLocations';
import {
  OPPORTUNITY_DISCIPLINES,
  OPPORTUNITY_TYPE_LABEL,
  OPPORTUNITY_TYPE_PLURAL,
  OPPORTUNITY_TYPES,
  blankOpportunity,
  opportunityStatusLabel,
  type DOpportunity,
  type DOpportunityStatus,
  type DOpportunityType,
} from '../../data/prototype/siteOpportunities';
import { EditorSheet } from '../site-configuration/site-profile/EditorSheet';
import { profileField, profileFieldLabel } from '../site-configuration/site-profile/profileUi';

const PAGE = 6;

const TYPE_STYLE: Record<DOpportunityType, { icon: ReactNode; chip: string; tag: string }> = {
  availability: { icon: <CalendarRange className="size-5" aria-hidden />, chip: 'bg-[#eef0fb] text-[#3f51b5]', tag: 'bg-[#eef0fb] text-[#3f51b5]' },
  observership: { icon: <Eye className="size-5" aria-hidden />, chip: 'bg-[#e6f6f4] text-[#0f766e]', tag: 'bg-[#e6f6f4] text-[#0f766e]' },
  job: { icon: <BriefcaseBusiness className="size-5" aria-hidden />, chip: 'bg-[#fff4dc] text-[#7a5200]', tag: 'bg-[#fff4dc] text-[#7a5200]' },
};

const STATUS_STYLE: Record<DOpportunityStatus, string> = {
  open: 'bg-[#e7f6ee] text-[#0f5c3a]',
  closing: 'bg-[#fff4dc] text-[#7a5200]',
  full: 'bg-[#f4f4f5] text-[#545454]',
};

type TabId = 'all' | DOpportunityType;

const TABS: { id: TabId; label: string; icon: ReactNode }[] = [
  { id: 'all', label: 'All', icon: <LayoutGrid className="size-3.5" aria-hidden /> },
  { id: 'availability', label: 'Availabilities', icon: <CalendarRange className="size-3.5" aria-hidden /> },
  { id: 'observership', label: 'Observerships', icon: <Eye className="size-3.5" aria-hidden /> },
  { id: 'job', label: 'Jobs', icon: <BriefcaseBusiness className="size-3.5" aria-hidden /> },
];

function OpportunityTabs({ items, tab, onTab }: { items: DOpportunity[]; tab: TabId; onTab: (tab: TabId) => void }) {
  return (
    <div className="flex flex-wrap gap-1 rounded-[10px] bg-[#f4f4f5] p-1" role="tablist" aria-label="Opportunity types">
      {TABS.map((item, index) => {
        const count = item.id === 'all' ? items.length : items.filter((entry) => entry.type === item.id).length;
        const selected = tab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`opp-tab-${item.id}`}
            aria-selected={selected}
            aria-controls="opp-panel"
            tabIndex={selected ? 0 : -1}
            onClick={() => onTab(item.id)}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
              event.preventDefault();
              const step = event.key === 'ArrowRight' ? 1 : -1;
              onTab(TABS[(index + step + TABS.length) % TABS.length].id);
            }}
            className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] ${selected ? 'bg-white text-[#3f51b5] shadow-sm' : 'text-[#545454] hover:text-[#101828]'}`}
          >
            {item.icon}
            {item.label}
            <span className={`rounded-full px-1.5 text-[11px] ${selected ? 'bg-[#eef0fb]' : 'bg-white'}`}>{count}</span>
          </button>
        );
      })}
    </div>
  );
}

function OpportunityRow({ item }: { item: DOpportunity }) {
  const style = TYPE_STYLE[item.type];
  const seats = item.seatsTotal ? Math.round(((item.seatsOpen ?? 0) / item.seatsTotal) * 100) : 0;
  return (
    <li className="flex gap-3 border-b border-[#f0eef1] py-3">
      <span className={`grid size-10 shrink-0 place-items-center rounded-[10px] ${style.chip}`}>{style.icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-[14px] font-semibold text-[#101828]">{item.title}</span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.tag}`}>{OPPORTUNITY_TYPE_LABEL[item.type]}</span>
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#545454]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden />
            {item.location}
          </span>
          <span>{item.when}</span>
          <span>{item.duration}</span>
        </span>
        <span className="mt-1.5 flex flex-wrap gap-1">
          {item.disciplines.map((discipline) => (
            <span key={discipline} className="rounded-full border border-[#e4e1e6] px-2 py-0.5 text-[11px] text-[#3f3f46]">
              {discipline}
            </span>
          ))}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1.5">
        {item.type === 'job' ? (
          <span className="text-[12px] font-medium text-[#3f3f46]">{item.employment}</span>
        ) : (
          <span className="text-right">
            <span className="block text-[12px] font-medium text-[#3f3f46]">
              {item.seatsOpen ?? 0} of {item.seatsTotal ?? 0} open
            </span>
            <span className="mt-1 block h-1.5 w-16 overflow-hidden rounded-full bg-[#ececf0]">
              <span className="block h-full rounded-full bg-[#3f51b5]" style={{ width: `${seats}%` }} />
            </span>
          </span>
        )}
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[item.status]}`}>
          {item.status === 'closing' ? <Clock className="size-3" aria-hidden /> : null}
          {opportunityStatusLabel(item)}
        </span>
      </span>
    </li>
  );
}

export function OpportunitiesBlock({ items }: { items: DOpportunity[] }) {
  const [tab, setTab] = useState<TabId>('all');
  const [shown, setShown] = useState(PAGE);
  const matches = tab === 'all' ? items : items.filter((item) => item.type === tab);

  useEffect(() => {
    setShown(PAGE);
  }, [tab]);

  return (
    <div>
      <OpportunityTabs items={items} tab={tab} onTab={setTab} />
      <div id="opp-panel" role="tabpanel" aria-labelledby={`opp-tab-${tab}`} className="mt-2">
        {matches.length ? (
          <ul aria-label="Opportunities">
            {matches.slice(0, shown).map((item) => (
              <OpportunityRow key={item.id} item={item} />
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center text-[13px] text-[#727279]">No {tab === 'all' ? 'opportunities' : OPPORTUNITY_TYPE_PLURAL[tab].toLowerCase()} yet.</p>
        )}
        {shown < matches.length ? (
          <button
            type="button"
            onClick={() => setShown((count) => count + PAGE)}
            className="mt-2 flex w-full items-center justify-center rounded-[8px] border border-dashed border-[#c6c6ca] bg-white px-3 py-2.5 text-[13px] font-semibold text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
          >
            View more
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function OpportunitiesEditor({
  open,
  items,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  items: DOpportunity[];
  onOpenChange: (open: boolean) => void;
  onSave: (items: DOpportunity[]) => void;
}) {
  const [draft, setDraft] = useState(items);
  const [tab, setTab] = useState<TabId>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const locations = activeSiteLocations().map((location) => location.name);
  const dirty = JSON.stringify(draft) !== JSON.stringify(items);

  useEffect(() => {
    if (!open) return;
    setDraft(items);
    setErrors({});
    setOpenId(null);
  }, [open, items]);

  function patch(id: string, next: Partial<DOpportunity>) {
    setDraft((current) => current.map((item) => (item.id === id ? { ...item, ...next } : item)));
  }

  function save() {
    const nextErrors: Record<string, string> = {};
    draft.forEach((item) => {
      if (!item.title.trim()) nextErrors[item.id] = 'Add a title.';
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setOpenId(Object.keys(nextErrors)[0]);
      return;
    }
    onSave(draft.map((item) => ({ ...item, title: item.title.trim() })));
    onOpenChange(false);
  }

  const shown = tab === 'all' ? draft : draft.filter((item) => item.type === tab);
  const addType: DOpportunityType = tab === 'all' ? 'availability' : tab;

  return (
    <EditorSheet open={open} onOpenChange={onOpenChange} title="Opportunities" description="Availabilities, observerships, and jobs shown on this profile." isDirty={dirty} onSave={save}>
      <OpportunityTabs items={draft} tab={tab} onTab={setTab} />
      <button
        type="button"
        onClick={() => {
          const created = blankOpportunity(addType, locations[0] ?? 'Bedlam Hospital');
          setDraft((current) => [created, ...current]);
          setOpenId(created.id);
          if (tab !== 'all' && tab !== addType) setTab(addType);
        }}
        className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-[#3f51b5] hover:underline"
      >
        <Plus className="size-4" aria-hidden />
        Add {OPPORTUNITY_TYPE_LABEL[addType].toLowerCase()}
      </button>
      <ul className="mt-3 flex flex-col gap-2">
        {shown.map((item) => {
          const placeOptions = locations.includes(item.location) || !item.location ? locations : [item.location, ...locations];
          return (
            <li key={item.id} className="rounded-[10px] border border-[#e4e1e6] bg-white">
              <button type="button" className="flex w-full items-center gap-2 px-3 py-2 text-left" aria-expanded={openId === item.id} onClick={() => setOpenId(openId === item.id ? null : item.id)}>
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-[#101828]">{item.title || 'Untitled'}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${TYPE_STYLE[item.type].tag}`}>{OPPORTUNITY_TYPE_LABEL[item.type]}</span>
              </button>
              {openId === item.id ? (
                <div className="grid gap-3 border-t border-[#f0eef1] px-3 py-3 sm:grid-cols-2">
                  <label className="sm:col-span-2">
                    <span className={profileFieldLabel}>Title</span>
                    <input className={profileField} value={item.title} onChange={(event) => patch(item.id, { title: event.target.value })} />
                    {errors[item.id] ? <span className="mt-1 block text-[12px] text-[#c62828]">{errors[item.id]}</span> : null}
                  </label>
                  <label>
                    <span className={profileFieldLabel}>Type</span>
                    <select className={profileField} value={item.type} onChange={(event) => patch(item.id, { type: event.target.value as DOpportunityType })}>
                      {OPPORTUNITY_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {OPPORTUNITY_TYPE_LABEL[type]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className={profileFieldLabel}>Location</span>
                    <select className={profileField} value={item.location} onChange={(event) => patch(item.id, { location: event.target.value })}>
                      {placeOptions.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className={profileFieldLabel}>When</span>
                    <input className={profileField} value={item.when} onChange={(event) => patch(item.id, { when: event.target.value })} />
                  </label>
                  <label>
                    <span className={profileFieldLabel}>Duration</span>
                    <input className={profileField} value={item.duration} onChange={(event) => patch(item.id, { duration: event.target.value })} />
                  </label>
                  {item.type !== 'job' ? (
                    <>
                      <label>
                        <span className={profileFieldLabel}>Seats open</span>
                        <input className={profileField} type="number" min={0} value={item.seatsOpen ?? 0} onChange={(event) => patch(item.id, { seatsOpen: Number(event.target.value) })} />
                      </label>
                      <label>
                        <span className={profileFieldLabel}>Seats total</span>
                        <input className={profileField} type="number" min={0} value={item.seatsTotal ?? 0} onChange={(event) => patch(item.id, { seatsTotal: Number(event.target.value) })} />
                      </label>
                    </>
                  ) : null}
                  {item.type === 'availability' ? (
                    <label>
                      <span className={profileFieldLabel}>Format</span>
                      <select className={profileField} value={item.format ?? 'Individual'} onChange={(event) => patch(item.id, { format: event.target.value as 'Individual' | 'Group' })}>
                        <option>Individual</option>
                        <option>Group</option>
                      </select>
                    </label>
                  ) : null}
                  {item.type === 'job' ? (
                    <label>
                      <span className={profileFieldLabel}>Employment</span>
                      <select className={profileField} value={item.employment ?? 'Full-time'} onChange={(event) => patch(item.id, { employment: event.target.value as DOpportunity['employment'] })}>
                        <option>Full-time</option>
                        <option>Part-time</option>
                        <option>PRN</option>
                      </select>
                    </label>
                  ) : null}
                  <label>
                    <span className={profileFieldLabel}>Status</span>
                    <select className={profileField} value={item.status} onChange={(event) => patch(item.id, { status: event.target.value as DOpportunityStatus })}>
                      <option value="open">Open</option>
                      <option value="closing">Closing soon</option>
                      <option value="full">{item.type === 'job' ? 'Filled' : 'Full'}</option>
                    </select>
                  </label>
                  <fieldset className="sm:col-span-2">
                    <legend className={profileFieldLabel}>Disciplines</legend>
                    <div className="flex flex-wrap gap-1.5">
                      {OPPORTUNITY_DISCIPLINES.map((discipline) => {
                        const on = item.disciplines.includes(discipline);
                        return (
                          <button
                            key={discipline}
                            type="button"
                            aria-pressed={on}
                            onClick={() => patch(item.id, { disciplines: on ? item.disciplines.filter((name) => name !== discipline) : [...item.disciplines, discipline] })}
                            className={`rounded-full border px-2.5 py-1 text-[12px] font-medium ${on ? 'border-[#3f51b5] bg-[#eef0fb] text-[#3f51b5]' : 'border-[#e4e1e6] text-[#545454]'}`}
                          >
                            {discipline}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                  <button
                    type="button"
                    onClick={() => setDraft((current) => current.filter((entry) => entry.id !== item.id))}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#c62828] hover:underline"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                    Remove
                  </button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </EditorSheet>
  );
}
