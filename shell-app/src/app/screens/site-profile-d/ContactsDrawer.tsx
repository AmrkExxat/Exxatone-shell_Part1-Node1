import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Switch } from '../../components/ui/switch';
import type { ProfileContact } from '../../data/prototype/siteProfile';
import type { SiteProfileD } from '../../data/prototype/siteProfileD';
import { avatarTone, staffInitials } from '../../data/prototype/siteStaff';
import { EditorSheet } from '../site-configuration/site-profile/EditorSheet';

const SWITCH = 'data-[state=checked]:bg-[#11ac78] data-[state=unchecked]:bg-[#e4e4e7]';

/** Contacts come from Exxat. The site chooses which ones appear; it cannot add or edit them. */
export function ContactsDrawer({
  open,
  profile,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  profile: SiteProfileD;
  onOpenChange: (open: boolean) => void;
  onSave: (contacts: ProfileContact[]) => void;
}) {
  const { siteId = '' } = useParams<{ siteId: string }>();
  const [contacts, setContacts] = useState<ProfileContact[]>(profile.contacts);
  const dirty = contacts.some((contact, index) => contact.included !== profile.contacts[index]?.included);

  useEffect(() => {
    if (open) setContacts(profile.contacts);
  }, [open, profile.contacts]);

  function setAll(included: boolean) {
    setContacts((current) => current.map((contact) => ({ ...contact, included })));
  }

  function setOne(id: string, included: boolean) {
    setContacts((current) => current.map((contact) => (contact.id === id ? { ...contact, included } : contact)));
  }

  return (
    <EditorSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Contacts"
      description="Choose who appears on this profile. Contacts are fetched from Exxat and stay there."
      isDirty={dirty}
      onSave={() => {
        onSave(contacts);
        onOpenChange(false);
      }}
    >
      <p className="text-[13px]">
        <Link to={`/site/${siteId}/personnel`} className="font-semibold text-[#3f51b5] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]">
          Manage contacts
        </Link>
      </p>
      <div className="mt-3 flex gap-3 text-[13px] font-semibold">
        <button type="button" className="text-[#3f51b5] hover:underline" onClick={() => setAll(true)}>
          Show all
        </button>
        <button type="button" className="text-[#3f51b5] hover:underline" onClick={() => setAll(false)}>
          Hide all
        </button>
      </div>
      <ul className="mt-3 flex flex-col gap-2" aria-label="Contacts on this profile">
        {contacts.map((contact) => (
          <li key={contact.id} className="flex items-center gap-3 rounded-[8px] border border-[#e4e1e6] bg-white px-3 py-2">
            <span className={`grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-semibold text-white ${avatarTone(contact.id)}`}>
              {staffInitials(contact.name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-semibold text-[#101828]">{contact.name}</span>
              {contact.designation ? <span className="block text-[12px] text-[#545454]">{contact.designation}</span> : null}
              <span className="block truncate text-[12px] text-[#727279]">{contact.email}</span>
              {contact.category ? <span className="mt-1 inline-flex rounded-full bg-[#eef0fb] px-2 py-0.5 text-[11px] font-medium text-[#3f51b5]">{contact.category}</span> : null}
            </span>
            <Switch checked={contact.included} onCheckedChange={(on) => setOne(contact.id, on)} aria-label={`Show ${contact.name} on profile`} className={SWITCH} />
          </li>
        ))}
      </ul>
    </EditorSheet>
  );
}
