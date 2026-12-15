import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { SITE_LOCATIONS } from '../../data/prototype/siteLocations';
import { EditorSheet } from '../site-configuration/site-profile/EditorSheet';
import { LocationFilterButton, LocationRow, LocationSearch } from './LocationsMap';

const PAGE = 10;

export function LocationsDrawer({ open, siteId, onOpenChange }: { open: boolean; siteId: string; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [withDepartments, setWithDepartments] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const needle = query.trim().toLowerCase();
  const matches = SITE_LOCATIONS.filter((location) => {
    if (status === 'active' && !location.active) return false;
    if (status === 'inactive' && location.active) return false;
    if (withDepartments && location.departments.length === 0) return false;
    return !needle || `${location.name} ${location.address}`.toLowerCase().includes(needle);
  });

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setStatus('all');
    setWithDepartments(false);
    setShown(PAGE);
  }, [open]);

  useEffect(() => {
    setShown(PAGE);
  }, [needle, status, withDepartments]);

  const visible = matches.slice(0, shown);

  return (
    <EditorSheet open={open} onOpenChange={onOpenChange} title="Locations" description="Locations on this profile come from the site’s location records.">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <LocationSearch query={query} onQuery={setQuery} label="Search locations" />
        </div>
        <LocationFilterButton
          status={status}
          onStatus={setStatus}
          withDepartments={withDepartments}
          onWithDepartments={setWithDepartments}
          contentClassName="z-[80] w-56 p-3"
        />
      </div>
      <p className="mt-3 text-[13px]">
        <Link to={`/site/${siteId}/locations`} className="font-semibold text-[#3f51b5] hover:underline">
          Manage locations
        </Link>
      </p>
      <p className="mt-3 text-[12px] text-[#727279]">
        Showing {Math.min(shown, matches.length)} of {matches.length}
      </p>
      {visible.length ? (
        <ul className="mt-2 flex flex-col gap-2" aria-label="All locations">
          {visible.map((location) => (
            <li key={location.id}>
              <LocationRow location={location} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[13px] text-[#727279]">No locations match that search.</p>
      )}
      {shown < matches.length ? (
        <button
          type="button"
          onClick={() => setShown((count) => count + PAGE)}
          className="mt-3 w-full rounded-[8px] border border-dashed border-[#c6c6ca] bg-white py-2 text-[13px] font-semibold text-[#3f51b5] hover:bg-[#f5f6fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
        >
          View more
        </button>
      ) : null}
    </EditorSheet>
  );
}
