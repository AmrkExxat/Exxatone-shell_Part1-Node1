import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { ProfileContact, SiteProfileDraft, Visibility } from '../../../data/prototype/siteProfile';
import { EditorSheet } from './EditorSheet';
import { drawerSection } from './profileDrawer';
import { profileField, profileFieldLabel, profileLinkAction } from './profileUi';
import { VisibilitySelector } from './VisibilitySelector';

const emptyContact = (): ProfileContact => ({
  id: `contact-${Date.now()}`,
  name: '',
  designation: '',
  email: '',
  category: '',
  included: true,
});

export function ContactsEditor({
  open,
  draft,
  onOpenChange,
  onSave,
  showVisibility = true,
}: {
  open: boolean;
  draft: SiteProfileDraft;
  onOpenChange: (open: boolean) => void;
  onSave: (contacts: ProfileContact[], visibility: Visibility) => void;
  showVisibility?: boolean;
}) {
  const [visibility, setVisibility] = useState(draft.visibility.contacts);
  const [contacts, setContacts] = useState<ProfileContact[]>(draft.contacts);
  const [error, setError] = useState('');

  function update(id: string, patch: Partial<ProfileContact>) {
    setContacts((current) => current.map((contact) => (contact.id === id ? { ...contact, ...patch } : contact)));
  }

  function save() {
    const invalid = contacts.some(
      (contact) =>
        (contact.included || contact.name.trim() || contact.email.trim()) &&
        (!contact.name.trim() || !contact.email.includes('@')),
    );
    if (invalid) {
      setError('Each contact needs a name and an email address, or remove the row.');
      return;
    }
    onSave(
      contacts.filter((contact) => contact.name.trim() || contact.email.trim()),
      visibility,
    );
    onOpenChange(false);
  }

  return (
    <EditorSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Contacts"
      description="Choose which contacts appear on the profile. All included contacts share one visibility setting."
      isDirty={visibility !== draft.visibility.contacts || JSON.stringify(contacts) !== JSON.stringify(draft.contacts)}
      onSave={save}
    >
      {showVisibility ? <VisibilitySelector name="Contacts" value={visibility} onChange={setVisibility} /> : null}
      <ul className="mt-4 flex flex-col gap-3">
        {contacts.map((contact) => (
          <li key={contact.id} className={drawerSection}>
            <label className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-[#212121]">
              <input
                type="checkbox"
                checked={contact.included}
                onChange={(event) => update(contact.id, { included: event.target.checked })}
                className="size-3.5 accent-[#3f51b5]"
              />
              Include on profile
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className={profileFieldLabel}>
                Name
                <input className={`${profileField} mt-1`} value={contact.name} onChange={(event) => update(contact.id, { name: event.target.value })} />
              </label>
              <label className={profileFieldLabel}>
                Designation
                <input className={`${profileField} mt-1`} value={contact.designation} onChange={(event) => update(contact.id, { designation: event.target.value })} />
              </label>
              <label className={profileFieldLabel}>
                Email
                <input className={`${profileField} mt-1`} type="email" value={contact.email} onChange={(event) => update(contact.id, { email: event.target.value })} />
              </label>
              <label className={profileFieldLabel}>
                Category
                <input className={`${profileField} mt-1`} value={contact.category} onChange={(event) => update(contact.id, { category: event.target.value })} />
              </label>
            </div>
            <button
              type="button"
              className="mt-3 text-[12px] font-medium text-[#c62828]"
              onClick={() => setContacts((current) => current.filter((row) => row.id !== contact.id))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={`${profileLinkAction} mt-3`} onClick={() => setContacts((current) => [...current, emptyContact()])}>
        <Plus className="size-4" aria-hidden />
        Add contact
      </button>
      {error ? (
        <p className="mt-2 text-[13px] leading-5 text-[#c62828]" role="alert">
          {error}
        </p>
      ) : null}
    </EditorSheet>
  );
}
