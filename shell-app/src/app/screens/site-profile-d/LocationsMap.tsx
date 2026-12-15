import { ListFilter, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Checkbox } from '../../components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '../../components/ui/popover';
import { activeSiteLocations, locationCountHint, SITE_LOCATIONS, type SiteLocationNode } from '../../data/prototype/siteLocations';
import { mapPin } from '../../data/prototype/siteProfileD';

const ROAD = { vectorEffect: 'non-scaling-stroke' as const, fill: 'none', strokeLinecap: 'round' as const };
const PAGE = 10;
const STATUSES = [
  { id: 'all', label: 'All statuses' },
  { id: 'active', label: 'Active' },
  { id: 'inactive', label: 'Inactive' },
] as const;

type LocationStatus = (typeof STATUSES)[number]['id'];

export function LocationFilterButton({
  status,
  onStatus,
  withDepartments,
  onWithDepartments,
  baseline = 'all',
  contentClassName = 'z-50 w-56 p-3',
}: {
  status: LocationStatus;
  onStatus: (status: LocationStatus) => void;
  withDepartments: boolean;
  onWithDepartments: (on: boolean) => void;
  /** Status that counts as “no extra filter”, so the button stays quiet. */
  baseline?: LocationStatus;
  contentClassName?: string;
}) {
  const filtering = status !== baseline || withDepartments;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Filter locations"
          className={`relative grid size-10 shrink-0 place-items-center rounded-[8px] border bg-white text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] ${filtering ? 'border-[#3f51b5]' : 'border-[#e4e1e6]'}`}
        >
          <ListFilter className="size-4" aria-hidden />
          {filtering ? <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#3f51b5]" /> : null}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className={contentClassName}>
        <p className="text-[12px] font-semibold text-[#727279]">Status</p>
        <div className="mt-2 flex flex-col" role="radiogroup" aria-label="Status">
          {STATUSES.map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={status === option.id}
              onClick={() => onStatus(option.id)}
              className={`rounded-[6px] px-2 py-1.5 text-left text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] ${status === option.id ? 'bg-[#f5f6fc] font-semibold text-[#3f51b5]' : 'text-[#3f3f46] hover:bg-[#f4f4f5]'}`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <label className="mt-2 flex items-center gap-2 border-t border-[#ececf0] pt-3 text-[13px] text-[#3f3f46]">
          <Checkbox checked={withDepartments} onCheckedChange={(value) => onWithDepartments(value === true)} />
          Has departments
        </label>
      </PopoverContent>
    </Popover>
  );
}

export function LocationsBlock({ animatePins = false, filters = false }: { animatePins?: boolean; filters?: boolean }) {
  const source = filters ? SITE_LOCATIONS : activeSiteLocations();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<LocationStatus>(filters ? 'active' : 'all');
  const [withDepartments, setWithDepartments] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [picked, setPicked] = useState('');
  const needle = query.trim().toLowerCase();
  const matches = source.filter((location) => {
    if (filters && status === 'active' && !location.active) return false;
    if (filters && status === 'inactive' && location.active) return false;
    if (filters && withDepartments && location.departments.length === 0) return false;
    return !needle || `${location.name} ${location.address}`.toLowerCase().includes(needle);
  });

  useEffect(() => {
    setShown(PAGE);
  }, [needle, status, withDepartments]);

  const visible = matches.slice(0, shown);
  const selectedId = matches.some((location) => location.id === picked) ? picked : (matches[0]?.id ?? '');
  const pins = visible.slice(0, 8);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
      <LocationsMap locations={pins} selectedId={selectedId} onSelect={setPicked} animatePins={animatePins} />
      <div className="flex min-w-0 flex-col">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <LocationSearch query={query} onQuery={setQuery} label="Search locations" />
          </div>
          {filters ? (
            <LocationFilterButton
              status={status}
              onStatus={setStatus}
              withDepartments={withDepartments}
              onWithDepartments={setWithDepartments}
              baseline="active"
            />
          ) : null}
        </div>
        <p className="mt-2 text-[12px] text-[#727279]">
          Showing {Math.min(shown, matches.length)} of {matches.length}
          {filters && (status !== 'active' || withDepartments) ? ' locations' : ' active locations'}
        </p>
        {visible.length ? (
          <ul className="mt-2 flex max-h-[360px] flex-col gap-2 overflow-y-auto pr-1" aria-label="Locations">
            {visible.map((location, index) => (
              <li key={location.id}>
                <LocationRow location={location} index={index < 8 ? index : undefined} selected={location.id === selectedId} onSelect={() => setPicked(location.id)} />
              </li>
            ))}
            {shown < matches.length ? (
              <li>
                <button
                  type="button"
                  onClick={() => setShown((count) => count + PAGE)}
                  className="flex w-full items-center justify-center rounded-[8px] border border-dashed border-[#c6c6ca] bg-white px-3 py-2.5 text-[13px] font-semibold text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
                >
                  View more
                </button>
              </li>
            ) : null}
          </ul>
        ) : (
          <p className="mt-3 text-[13px] text-[#727279]">No locations match that search.</p>
        )}
      </div>
    </div>
  );
}

export function LocationSearch({ query, onQuery, label }: { query: string; onQuery: (value: string) => void; label: string }) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#8c8c92]" aria-hidden />
      <input
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        placeholder={label}
        className="h-10 w-full rounded-[8px] border border-[#e4e1e6] bg-white pl-9 pr-9 text-[14px] text-[#101828] outline-none focus:border-[#3f51b5] focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
      />
      {query ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onQuery('')}
          className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-[#545454] hover:bg-[#f4f4f5]"
        >
          <X className="size-3.5" aria-hidden />
        </button>
      ) : null}
    </label>
  );
}

export function LocationRow({
  location,
  index,
  selected = false,
  onSelect,
}: {
  location: SiteLocationNode;
  index?: number;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const body = (
    <>
      {index !== undefined ? (
        <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${selected ? 'bg-[#3f51b5] text-white' : 'border border-[#3f51b5] bg-white text-[#3f51b5]'}`}>
          {index + 1}
        </span>
      ) : null}
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-[14px] font-semibold leading-5 text-[#101828]">{location.name}</span>
          {!location.active ? <span className="rounded-full bg-[#f4f4f5] px-1.5 text-[11px] font-medium text-[#616161]">Inactive</span> : null}
        </span>
        <span className="mt-0.5 block text-[12px] leading-4 text-[#545454]">{location.address}</span>
        <span className="mt-0.5 block text-[12px] leading-4 text-[#8c8c92]">{locationCountHint(location)}</span>
      </span>
    </>
  );
  if (!onSelect) {
    return <div className="flex items-start gap-3 rounded-[8px] border border-[#e4e1e6] bg-white px-3 py-2.5">{body}</div>;
  }
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex w-full items-start gap-3 rounded-[8px] border px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] ${
        selected ? 'border-[#3f51b5] bg-[#f5f6fc]' : 'border-[#e4e1e6] bg-white hover:bg-[#f9f9fa]'
      }`}
    >
      {body}
    </button>
  );
}

export function LocationsMap({
  locations,
  selectedId,
  onSelect,
  animatePins = false,
}: {
  locations: SiteLocationNode[];
  selectedId: string;
  onSelect: (id: string) => void;
  animatePins?: boolean;
}) {
  const selected = locations.find((location) => location.id === selectedId);
  return (
    <div className="relative h-[300px] w-full max-w-[460px] overflow-hidden rounded-[16px] border border-[#e4e1e6] bg-[#f2f3ee]" aria-label="Map of locations" role="group">
      {animatePins ? (
        <style>{`@keyframes d-pin-drop { from { transform: translate(-50%, -140%) scale(0.7); opacity: 0; } to { transform: translate(-50%, -50%) scale(1); opacity: 1; } }`}</style>
      ) : null}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        <ellipse cx="22" cy="30" rx="12" ry="9" fill="#dcebd5" />
        <ellipse cx="80" cy="18" rx="9" ry="7" fill="#dcebd5" />
        <ellipse cx="38" cy="82" rx="10" ry="6" fill="#dcebd5" />
        <path d="M100,40 C88,42 80,49 72,54 C66,58 62,60 58,58 L57,63 C63,66 71,63 79,67 C87,71 94,69 100,72 Z" fill="#bcd9ee" />
        <path d="M0,88 C14,82 24,90 38,84 C48,80 53,70 57,61" stroke="#bcd9ee" strokeWidth="5" {...ROAD} />
        {[12, 26, 40, 54, 68, 82].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="100" y2={y + 4} stroke="#ffffff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        ))}
        {[14, 30, 46, 62, 78, 92].map((x) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x - 3} y2="100" stroke="#ffffff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        ))}
        <ellipse cx="50" cy="48" rx="44" ry="40" stroke="#e5dcc3" strokeWidth="6" {...ROAD} />
        <ellipse cx="50" cy="48" rx="44" ry="40" stroke="#fff6dd" strokeWidth="3" {...ROAD} />
        <path d="M8,100 C28,74 44,62 60,46 C70,36 84,20 96,0" stroke="#e5dcc3" strokeWidth="7" {...ROAD} />
        <path d="M8,100 C28,74 44,62 60,46 C70,36 84,20 96,0" stroke="#fff6dd" strokeWidth="4" {...ROAD} />
        <path d="M52,0 C53,18 55,34 57,52" stroke="#e5dcc3" strokeWidth="6" {...ROAD} />
        <path d="M52,0 C53,18 55,34 57,52" stroke="#fff6dd" strokeWidth="3" {...ROAD} />
      </svg>
      <MapLabel x={46} y={38} strong>
        Baltimore
      </MapLabel>
      <MapLabel x={80} y={60}>Inner Harbor</MapLabel>
      <MapLabel x={56} y={8}>Towson</MapLabel>
      <MapLabel x={14} y={90}>Arbutus</MapLabel>
      <span className="absolute left-[67%] top-[30%] rounded-[3px] bg-[#1e5aa8] px-1 text-[10px] font-bold leading-4 text-white">I-95</span>

      {locations.map((location, index) => {
        const pin = mapPin(location.id, index);
        const on = location.id === selectedId;
        return (
          <button
            key={location.id}
            type="button"
            aria-label={`${index + 1}. ${location.name}`}
            aria-pressed={on}
            onClick={() => onSelect(location.id)}
            style={{
              left: `${pin.x}%`,
              top: `${pin.y}%`,
              animation: animatePins ? `d-pin-drop 0.45s ${index * 70}ms both` : undefined,
            }}
            className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-semibold shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] focus-visible:ring-offset-2 ${
              on ? 'z-10 size-9 border-[3px] border-white bg-[#3f51b5] text-[14px] text-white' : 'size-7 border-2 border-[#3f51b5] bg-white text-[12px] text-[#3f51b5]'
            }`}
          >
            {index + 1}
          </button>
        );
      })}

      {selected ? (
        <div className="absolute bottom-3 left-3 max-w-[70%] rounded-[8px] border border-[#e4e1e6] bg-white px-3 py-2 shadow-sm" aria-live="polite">
          <p className="text-[13px] font-semibold leading-5 text-[#101828]">{selected.name}</p>
          <p className="text-[12px] leading-4 text-[#727279]">{selected.address}</p>
        </div>
      ) : null}
      <span className="absolute bottom-1.5 right-2 text-[10px] text-[#8c8c92]">Illustrative map</span>
    </div>
  );
}

function MapLabel({ x, y, strong = false, children }: { x: number; y: number; strong?: boolean; children: string }) {
  return (
    <span
      aria-hidden
      style={{ left: `${x}%`, top: `${y}%` }}
      className={`pointer-events-none absolute -translate-x-1/2 whitespace-nowrap ${strong ? 'text-[12px] font-semibold uppercase tracking-wide text-[#6b6b73]' : 'text-[11px] italic text-[#8c8c92]'}`}
    >
      {children}
    </span>
  );
}
