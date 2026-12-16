import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Pencil, Plus, RefreshCw, Search, Trash2, Users } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Checkbox } from '../../components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '../../components/ui/popover';
import { sc } from './siteConfigurationTokens';

type Group = { id: string; name: string; coordinators: string[]; locations: number };

/** Location groups as they appear for Bedlam Hospital in production. */
const SEED: Group[] = [
  { id: 'darp', name: 'Darp Group', coordinators: ['Darp Dhameliya', 'Arkam Delawala', 'Priya Shah'], locations: 15 },
  { id: 'govind', name: 'Govind Group 1', coordinators: [], locations: 2 },
  { id: 'loc-c', name: 'Group by Loc C', coordinators: [], locations: 3 },
  { id: 'auto-1', name: 'Location_Automation_Grouping_2', coordinators: [], locations: 1 },
  { id: 'auto-2', name: 'Location_Automation_Grouping_2', coordinators: ['Mainak Chowdhury'], locations: 1 },
  { id: 'ml-group', name: 'Multi Level Group Group', coordinators: [], locations: 2 },
  { id: 'ml-individual', name: 'Multi Level Individual Group', coordinators: ['Mainak Chowdhury', 'Duplessis Preceptor'], locations: 1 },
  { id: 'ml-test', name: 'Multi Level Test group', coordinators: ['Test Count'], locations: 1 },
  { id: 'reg', name: 'New group Reg2502', coordinators: ['Test Personnel', 'Varun Mehta'], locations: 12 },
];

const PAGE_SIZES = [10, 20, 50];

export function LocationGroupingPage() {
  const [groups, setGroups] = useState<Group[]>(SEED);
  const [query, setQuery] = useState('');
  const [coordinators, setCoordinators] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(50);
  const [editor, setEditor] = useState<Group | 'new' | null>(null);

  const people = useMemo(() => [...new Set(groups.flatMap((group) => group.coordinators))].sort(), [groups]);
  const needle = query.trim().toLowerCase();
  const filtered = groups.filter((group) => {
    const haystack = `${group.name} ${group.coordinators.join(' ')}`.toLowerCase();
    if (needle && !haystack.includes(needle)) return false;
    if (coordinators.length && !coordinators.some((name) => group.coordinators.includes(name))) return false;
    return true;
  });
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pages - 1);
  const rows = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);

  function resetFilters() {
    setQuery('');
    setCoordinators([]);
    setPage(0);
  }

  function remove(group: Group) {
    setGroups((current) => current.filter((item) => item.id !== group.id));
    toast.success(`“${group.name}” removed`, {
      duration: 8000,
      action: { label: 'Undo', onClick: () => setGroups((current) => (current.some((item) => item.id === group.id) ? current : [...current, group])) },
    });
  }

  return (
    <div className="flex flex-col gap-3 pb-6 pt-1">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search groups</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#727279]" aria-hidden />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            placeholder="Search"
            className="h-9 w-full rounded-[6px] border border-[#e5e7eb] bg-white pl-9 pr-3 text-[13px] text-[#101828] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
          />
        </label>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className={`inline-flex h-9 items-center gap-2 rounded-[6px] border bg-white px-3 text-[13px] font-medium text-[#3f3f46] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] ${coordinators.length ? 'border-[#3f51b5]' : 'border-[#e5e7eb]'}`}
            >
              <Users className="size-4 text-[#3f51b5]" aria-hidden />
              Coordinators
              {coordinators.length ? <span className="rounded-full bg-[#eef0fb] px-1.5 text-[11px] font-semibold text-[#3f51b5]">{coordinators.length}</span> : null}
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="z-[80] w-64 p-3">
            <p className="text-[12px] font-semibold text-[#727279]">Coordinators</p>
            <div className="mt-2 flex max-h-64 flex-col gap-2 overflow-y-auto">
              {people.map((name) => (
                <label key={name} className="flex items-center gap-2 text-[13px] text-[#3f3f46]">
                  <Checkbox
                    checked={coordinators.includes(name)}
                    onCheckedChange={(value) => {
                      setCoordinators((current) => (value === true ? [...current, name] : current.filter((item) => item !== name)));
                      setPage(0);
                    }}
                  />
                  {name}
                </label>
              ))}
            </div>
          </PopoverContent>
        </Popover>
        <button
          type="button"
          aria-label="Refresh"
          onClick={resetFilters}
          className="grid size-9 place-items-center rounded-[6px] border border-[#e5e7eb] bg-white text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
        >
          <RefreshCw className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => setEditor('new')}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-[#3f51b5] bg-white px-3 text-[13px] font-semibold text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
        >
          <Plus className="size-4" aria-hidden />
          Add Group
        </button>
      </div>

      <section className={`${sc.infoCard} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="bg-[#eef0fb] text-[11px] font-semibold uppercase tracking-wide text-[#3f51b5]">
                <th className="px-4 py-3">Group</th>
                <th className="px-4 py-3">Group coordinators</th>
                <th className="px-4 py-3">Locations</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((group) => (
                <tr key={group.id} className="border-t border-[#eeeef0] text-[13px] text-[#364153]">
                  <td className="px-4 py-3 font-medium text-[#1e2939]">{group.name}</td>
                  <td className="px-4 py-3">
                    <Coordinators names={group.coordinators} />
                  </td>
                  <td className="px-4 py-3 tabular-nums">{group.locations}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${group.name}`}
                        onClick={() => setEditor(group)}
                        className="grid size-8 place-items-center rounded-full text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
                      >
                        <Pencil className="size-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${group.name}`}
                        onClick={() => remove(group)}
                        className="grid size-8 place-items-center rounded-full text-[#e11d48] hover:bg-[#fff1f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d48]"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[13px] text-[#727279]">
                    No groups match that search.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-4 border-t border-[#eeeef0] px-4 py-2.5 text-[12px] text-[#545454]">
          <label className="inline-flex items-center gap-2">
            Rows per page
            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(0);
              }}
              className="h-8 rounded border border-[#e5e7eb] bg-white px-2"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <span>
            Page {safePage + 1} of {pages} ({filtered.length} items)
          </span>
          <div className="flex items-center gap-1">
            <Pager label="First page" disabled={safePage === 0} onClick={() => setPage(0)}>
              <ChevronsLeft className="size-4" aria-hidden />
            </Pager>
            <Pager label="Previous page" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>
              <ChevronLeft className="size-4" aria-hidden />
            </Pager>
            <span className="grid h-8 min-w-8 place-items-center rounded-[6px] bg-[#3f51b5] px-2 font-semibold text-white">{safePage + 1}</span>
            <Pager label="Next page" disabled={safePage >= pages - 1} onClick={() => setPage(safePage + 1)}>
              <ChevronRight className="size-4" aria-hidden />
            </Pager>
            <Pager label="Last page" disabled={safePage >= pages - 1} onClick={() => setPage(pages - 1)}>
              <ChevronsRight className="size-4" aria-hidden />
            </Pager>
          </div>
        </div>
      </section>

      {editor ? (
        <GroupDialog
          group={editor === 'new' ? null : editor}
          onClose={() => setEditor(null)}
          onSave={(next) => {
            setGroups((current) => (editor === 'new' ? [...current, next] : current.map((item) => (item.id === next.id ? next : item))));
            setEditor(null);
            toast.success(editor === 'new' ? `“${next.name}” added` : `“${next.name}” updated`);
          }}
        />
      ) : null}
    </div>
  );
}

function Coordinators({ names }: { names: string[] }) {
  if (!names.length) return <span className="text-[#3f51b5]">_add Personnel</span>;
  const shown = names.slice(0, 2).join(', ');
  const extra = names.length - 2;
  return (
    <span>
      {shown}
      {extra > 0 ? <span className="ml-1 font-medium text-[#3f51b5]">+{extra} more</span> : null}
    </span>
  );
}

function Pager({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-[6px] text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] disabled:cursor-not-allowed disabled:text-[#c6c6ca]"
    >
      {children}
    </button>
  );
}

function GroupDialog({ group, onClose, onSave }: { group: Group | null; onClose: () => void; onSave: (group: Group) => void }) {
  const [name, setName] = useState(group?.name ?? '');
  const [people, setPeople] = useState(group?.coordinators.join(', ') ?? '');
  const [locations, setLocations] = useState(String(group?.locations ?? 1));
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4" role="presentation" onMouseDown={onClose}>
      <form
        role="dialog"
        aria-labelledby="group-dialog-title"
        className="w-full max-w-md rounded-[12px] bg-white p-5 shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault();
          const trimmed = name.trim();
          if (!trimmed) return;
          onSave({
            id: group?.id ?? `group-${Date.now()}`,
            name: trimmed,
            coordinators: people
              .split(',')
              .map((item) => item.trim())
              .filter(Boolean),
            locations: Math.max(0, Number(locations) || 0),
          });
        }}
      >
        <h2 id="group-dialog-title" className="text-[16px] font-semibold text-[#101828]">
          {group ? 'Edit group' : 'Add group'}
        </h2>
        <label className="mt-4 block text-[13px] font-semibold text-[#212121]">
          Group name
          <input value={name} onChange={(event) => setName(event.target.value)} className="mt-1 h-9 w-full rounded-[6px] border border-[#e5e7eb] px-3 font-normal" />
        </label>
        <label className="mt-3 block text-[13px] font-semibold text-[#212121]">
          Coordinators
          <input
            value={people}
            onChange={(event) => setPeople(event.target.value)}
            placeholder="Separate names with commas"
            className="mt-1 h-9 w-full rounded-[6px] border border-[#e5e7eb] px-3 font-normal"
          />
        </label>
        <label className="mt-3 block text-[13px] font-semibold text-[#212121]">
          Locations
          <input
            value={locations}
            inputMode="numeric"
            onChange={(event) => setLocations(event.target.value)}
            className="mt-1 h-9 w-full rounded-[6px] border border-[#e5e7eb] px-3 font-normal"
          />
        </label>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-9 rounded-[6px] px-3 text-[13px] font-medium text-[#3f3f46] hover:bg-[#f4f4f5]">
            Cancel
          </button>
          <button type="submit" disabled={!name.trim()} className="h-9 rounded-[6px] bg-[#3f51b5] px-4 text-[13px] font-semibold text-white hover:bg-[#3544a5] disabled:opacity-40">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
