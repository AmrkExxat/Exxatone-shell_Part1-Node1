import { ListFilter } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Checkbox } from '../../components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '../../components/ui/popover';
import { Switch } from '../../components/ui/switch';
import { STAFF_TEAMS, SITE_STAFF, avatarTone, staffInitials, visibleStaff, type SiteStaffMember } from '../../data/prototype/siteStaff';
import type { SiteProfileD } from '../../data/prototype/siteProfileD';
import { EditorSheet } from '../site-configuration/site-profile/EditorSheet';
import { LocationSearch } from './LocationsMap';

const PAGE = 10;
const SWITCH = 'data-[state=checked]:bg-[#11ac78] data-[state=unchecked]:bg-[#e4e4e7]';

function useStaffQuery(people: SiteStaffMember[]) {
  const [query, setQuery] = useState('');
  const [teams, setTeams] = useState<string[]>([]);
  const [allTeamsOnly, setAllTeamsOnly] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const needle = query.trim().toLowerCase();
  const filtering = teams.length > 0 || allTeamsOnly;
  const peopleKey = people.map((member) => member.id).join('|');
  const matches = people.filter((member) => {
    if (needle && !`${member.name} ${member.title}`.toLowerCase().includes(needle)) return false;
    if (!filtering) return true;
    if (allTeamsOnly && member.teams.length === 0) return true;
    return teams.some((team) => member.teams.includes(team));
  });

  useEffect(() => {
    setShown(PAGE);
  }, [needle, teams, allTeamsOnly, peopleKey]);

  return { query, setQuery, teams, setTeams, allTeamsOnly, setAllTeamsOnly, filtering, matches, shown, setShown };
}

function TeamTags({ teams }: { teams: string[] }) {
  if (!teams.length) return <span className="rounded-full bg-[#f4f4f5] px-2 py-0.5 text-[11px] text-[#727279]">All teams</span>;
  const extra = teams.length - 2;
  return (
    <>
      {teams.slice(0, 2).map((team) => (
        <span key={team} className="rounded-full bg-[#eef0fb] px-2 py-0.5 text-[11px] font-medium text-[#3f51b5]">
          {team}
        </span>
      ))}
      {extra > 0 ? (
        <span className="rounded-full bg-[#f4f4f5] px-2 py-0.5 text-[11px] text-[#545454]" title={teams.slice(2).join(', ')}>
          +{extra}
        </span>
      ) : null}
    </>
  );
}

function StaffFilter({
  teams,
  onTeams,
  allTeamsOnly,
  onAllTeamsOnly,
  filtering,
}: {
  teams: string[];
  onTeams: (teams: string[]) => void;
  allTeamsOnly: boolean;
  onAllTeamsOnly: (on: boolean) => void;
  filtering: boolean;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Filter staff"
          className={`relative grid size-10 shrink-0 place-items-center rounded-[8px] border bg-white text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] ${filtering ? 'border-[#3f51b5]' : 'border-[#e4e1e6]'}`}
        >
          <ListFilter className="size-4" aria-hidden />
          {filtering ? <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#3f51b5]" /> : null}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="z-[80] w-64 p-3">
        <p className="text-[12px] font-semibold text-[#727279]">Teams</p>
        <div className="mt-2 flex flex-col gap-2">
          {STAFF_TEAMS.map((team) => (
            <label key={team} className="flex items-center gap-2 text-[13px] text-[#3f3f46]">
              <Checkbox
                checked={teams.includes(team)}
                onCheckedChange={(value) => onTeams(value === true ? [...teams, team] : teams.filter((item) => item !== team))}
              />
              {team}
            </label>
          ))}
          <label className="flex items-center gap-2 border-t border-[#ececf0] pt-2 text-[13px] text-[#3f3f46]">
            <Checkbox checked={allTeamsOnly} onCheckedChange={(value) => onAllTeamsOnly(value === true)} />
            All teams only
          </label>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function StaffRows({ people, shown, onMore }: { people: SiteStaffMember[]; shown: number; onMore: () => void }) {
  const visible = people.slice(0, shown);
  if (!visible.length) return <p className="mt-3 text-[13px] text-[#727279]">No staff match that search.</p>;
  return (
    <div className="mt-2">
      <div className="hidden grid-cols-[minmax(0,1.4fr)_9rem_minmax(0,1fr)] gap-3 px-1 text-[12px] text-[#727279] sm:grid">
        <span>Staff member</span>
        <span>Title</span>
        <span>Teams</span>
      </div>
      <ul className="mt-1 flex max-h-[420px] flex-col overflow-y-auto" aria-label="Staff">
        {visible.map((member) => (
          <li key={member.id} className="grid grid-cols-1 items-center gap-2 border-b border-[#f0eef1] py-2.5 sm:grid-cols-[minmax(0,1.4fr)_9rem_minmax(0,1fr)] sm:gap-3">
            <span className="flex min-w-0 items-center gap-3">
              <span className={`grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-semibold text-white ${avatarTone(member.id)}`}>
                {staffInitials(member.name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[14px] font-semibold text-[#101828]">{member.name}</span>
                <span className="block text-[13px] text-[#545454] sm:hidden">{member.title}</span>
                <span className="mt-1 flex flex-wrap gap-1 sm:hidden">
                  <TeamTags teams={member.teams} />
                </span>
              </span>
            </span>
            <span className="hidden text-[13px] text-[#545454] sm:block">{member.title}</span>
            <span className="hidden flex-wrap gap-1 sm:flex">
              <TeamTags teams={member.teams} />
            </span>
          </li>
        ))}
        {shown < people.length ? (
          <li className="py-2">
            <button
              type="button"
              onClick={onMore}
              className="flex w-full items-center justify-center rounded-[8px] border border-dashed border-[#c6c6ca] bg-white px-3 py-2.5 text-[13px] font-semibold text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
            >
              View more
            </button>
          </li>
        ) : null}
      </ul>
    </div>
  );
}

export function StaffBlock({ profile, editing }: { profile: SiteProfileD; editing: boolean }) {
  const people = visibleStaff(profile.staffHidden);
  const query = useStaffQuery(people);
  return (
    <div>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <LocationSearch query={query.query} onQuery={query.setQuery} label="Search staff" />
        </div>
        <StaffFilter
          teams={query.teams}
          onTeams={query.setTeams}
          allTeamsOnly={query.allTeamsOnly}
          onAllTeamsOnly={query.setAllTeamsOnly}
          filtering={query.filtering}
        />
      </div>
      <p className="mt-2 text-[12px] text-[#727279]">
        Showing {Math.min(query.shown, query.matches.length)} of {query.matches.length} staff
      </p>
      {editing && profile.staffHidden.length ? (
        <p className="mt-1 text-[12px] text-[#545454]">
          {profile.staffHidden.length} {profile.staffHidden.length === 1 ? 'person' : 'people'} hidden from this profile
        </p>
      ) : null}
      <StaffRows people={query.matches} shown={query.shown} onMore={() => query.setShown((count) => count + PAGE)} />
    </div>
  );
}

export function StaffDrawer({
  open,
  profile,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  profile: SiteProfileD;
  onOpenChange: (open: boolean) => void;
  onSave: (hidden: string[]) => void;
}) {
  const { siteId = '' } = useParams<{ siteId: string }>();
  const [hidden, setHidden] = useState<string[]>(profile.staffHidden);
  const query = useStaffQuery(SITE_STAFF);
  const dirty = hidden.slice().sort().join('|') !== profile.staffHidden.slice().sort().join('|');

  useEffect(() => {
    if (open) setHidden(profile.staffHidden);
  }, [open, profile.staffHidden]);

  function setShown(ids: string[], on: boolean) {
    setHidden((current) => {
      const next = new Set(current);
      ids.forEach((id) => (on ? next.delete(id) : next.add(id)));
      return [...next];
    });
  }

  const filteredIds = query.matches.map((member) => member.id);

  return (
    <EditorSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Staff"
      description="Choose who appears on this profile. Staff records stay in Exxat."
      isDirty={dirty}
      onSave={() => {
        onSave(hidden);
        onOpenChange(false);
      }}
    >
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <LocationSearch query={query.query} onQuery={query.setQuery} label="Search staff" />
        </div>
        <StaffFilter
          teams={query.teams}
          onTeams={query.setTeams}
          allTeamsOnly={query.allTeamsOnly}
          onAllTeamsOnly={query.setAllTeamsOnly}
          filtering={query.filtering}
        />
      </div>
      <p className="mt-3 text-[13px]">
        <Link to={`/site/${siteId}/personnel`} className="font-semibold text-[#3f51b5] hover:underline">
          Manage staff
        </Link>
      </p>
      <div className="mt-3 flex gap-3 text-[13px] font-semibold">
        <button type="button" className="text-[#3f51b5] hover:underline" onClick={() => setShown(filteredIds, true)}>
          Show all
        </button>
        <button type="button" className="text-[#3f51b5] hover:underline" onClick={() => setShown(filteredIds, false)}>
          Hide all in this filter
        </button>
      </div>
      <ul className="mt-3 flex flex-col gap-2" aria-label="Staff on this profile">
        {query.matches.slice(0, query.shown).map((member) => (
          <li key={member.id} className="flex items-center gap-3 rounded-[8px] border border-[#e4e1e6] bg-white px-3 py-2">
            <span className={`grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-semibold text-white ${avatarTone(member.id)}`}>
              {staffInitials(member.name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-semibold text-[#101828]">{member.name}</span>
              <span className="block text-[12px] text-[#545454]">{member.title}</span>
              <span className="mt-1 flex flex-wrap gap-1">
                <TeamTags teams={member.teams} />
              </span>
            </span>
            <Switch checked={!hidden.includes(member.id)} onCheckedChange={(on) => setShown([member.id], on)} aria-label={`Show ${member.name} on profile`} className={SWITCH} />
          </li>
        ))}
      </ul>
      {query.shown < query.matches.length ? (
        <button
          type="button"
          onClick={() => query.setShown((count) => count + PAGE)}
          className="mt-3 w-full rounded-[8px] border border-dashed border-[#c6c6ca] bg-white py-2 text-[13px] font-semibold text-[#3f51b5] hover:bg-[#f5f6fc]"
        >
          View more
        </button>
      ) : null}
    </EditorSheet>
  );
}
