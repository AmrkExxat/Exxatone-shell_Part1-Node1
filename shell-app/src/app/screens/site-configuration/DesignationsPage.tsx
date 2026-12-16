import { Pencil, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { sc } from './siteConfigurationTokens';

/** Bedlam designations as they appear in production, each with its chip colour. */
const SEED: { name: string; chip: string }[] = [
  { name: 'Admin', chip: 'bg-[#f8d7da] text-[#5c2a2a]' },
  { name: 'admin2', chip: 'bg-[#e74c3c] text-white' },
  { name: 'AutomationDesignationTalent', chip: 'bg-white text-[#364153] border border-[#e5e7eb]' },
  { name: 'CI', chip: 'bg-[#1e8449] text-white' },
  { name: 'Dean', chip: 'bg-[#d6eaf8] text-[#1a5276]' },
  { name: 'Medical Director', chip: 'bg-[#d5f5e3] text-[#196f3d]' },
  { name: 'medical head', chip: 'bg-[#e67e22] text-white' },
  { name: 'PROD Designation', chip: 'bg-[#2471a3] text-white' },
  { name: 'RegressionDesignation', chip: 'bg-[#1a5276] text-white' },
  { name: 'RegressionTestingDesignations', chip: 'bg-[#f4d03f] text-[#5d4e00]' },
  { name: 'Superadmin', chip: 'bg-[#d7bde2] text-[#4a235a]' },
  { name: 'Supervisor', chip: 'bg-[#fcf3cf] text-[#7d6608]' },
];

const ADD_CHIP = 'bg-[#eef0fb] text-[#3f51b5]';

export function DesignationsPage() {
  const [items, setItems] = useState(SEED);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  function add() {
    const name = draft.trim();
    if (!name || items.some((item) => item.name.toLowerCase() === name.toLowerCase())) return;
    setItems((current) => [...current, { name, chip: ADD_CHIP }]);
    setDraft('');
  }

  return (
    <div className="pb-6 pt-1">
      <section className={sc.infoCard}>
        <div className={sc.cardHeader}>
          <h1 className={sc.cardTitle}>Designation</h1>
          <button
            type="button"
            aria-label={editing ? 'Done editing designations' : 'Edit designations'}
            aria-pressed={editing}
            onClick={() => setEditing((value) => !value)}
            className="grid size-8 place-items-center rounded-full text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
          >
            <Pencil className="size-4" aria-hidden />
          </button>
        </div>
        <div className={sc.cardBody}>
          <ul className="flex flex-wrap gap-2" aria-label="Designations">
            {items.map((item) => (
              <li key={item.name} className={`inline-flex items-center gap-1 rounded-[4px] px-2 py-1 text-[13px] leading-5 ${item.chip}`}>
                {item.name}
                {editing ? (
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => setItems((current) => current.filter((row) => row.name !== item.name))}
                    className="grid size-4 place-items-center rounded-full hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
                  >
                    <X className="size-3" aria-hidden />
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
          {editing ? (
            <form
              className="mt-4 flex max-w-sm items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                add();
              }}
            >
              <label className="sr-only" htmlFor="new-designation">
                New designation
              </label>
              <input
                id="new-designation"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Add a designation"
                className="h-9 min-w-0 flex-1 rounded-[6px] border border-[#e5e7eb] px-3 text-[13px] text-[#101828] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex h-9 items-center gap-1 rounded-[6px] border border-[#3f51b5] px-3 text-[13px] font-semibold text-[#3f51b5] hover:bg-[#f5f6fc] disabled:opacity-40"
              >
                <Plus className="size-3.5" aria-hidden />
                Add
              </button>
            </form>
          ) : null}
        </div>
      </section>
    </div>
  );
}
