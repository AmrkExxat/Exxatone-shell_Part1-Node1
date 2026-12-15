import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { ProfileResource, SiteProfileDraft, Visibility } from '../../../data/prototype/siteProfile';
import { EditorSheet } from './EditorSheet';
import { drawerSection } from './profileDrawer';
import { FileChooser } from './FileChooser';
import { profileField, profileFieldLabel, profileLinkAction } from './profileUi';
import { VisibilitySelector } from './VisibilitySelector';

function blankResource(): ProfileResource {
  return { id: `resource-${Date.now()}`, name: '', description: '', fileName: '' };
}

export function ResourcesEditor({
  open,
  draft,
  onOpenChange,
  onSave,
  showVisibility = true,
}: {
  open: boolean;
  draft: SiteProfileDraft;
  onOpenChange: (open: boolean) => void;
  onSave: (resources: ProfileResource[], visibility: Visibility) => void;
  showVisibility?: boolean;
}) {
  const [visibility, setVisibility] = useState(draft.visibility.resources);
  const [resources, setResources] = useState<ProfileResource[]>(draft.resources);
  const [error, setError] = useState('');

  function update(id: string, patch: Partial<ProfileResource>) {
    setResources((current) => current.map((resource) => (resource.id === id ? { ...resource, ...patch } : resource)));
  }

  function save() {
    const invalid = resources.some((resource) => (resource.name.trim() || resource.fileName.trim()) && (!resource.name.trim() || !resource.fileName.trim()));
    if (invalid) {
      setError('Each resource needs a name and a file, or remove the row.');
      return;
    }
    onSave(
      resources.filter((resource) => resource.name.trim() && resource.fileName.trim()),
      visibility,
    );
    onOpenChange(false);
  }

  return (
    <EditorSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Site Resources"
      description={showVisibility ? 'Upload names are stored for this prototype. PDF, DOC, and DOCX up to 10MB. Every resource shares one visibility setting.' : 'Upload names are stored for this prototype. PDF, DOC, and DOCX up to 10MB.'}
      isDirty={visibility !== draft.visibility.resources || JSON.stringify(resources) !== JSON.stringify(draft.resources)}
      onSave={save}
    >
      {showVisibility ? <VisibilitySelector name="Site Resources" value={visibility} onChange={setVisibility} /> : null}
      <ul className="mt-4 flex flex-col gap-3">
        {resources.map((resource) => (
          <li key={resource.id} className={drawerSection}>
            <label className={profileFieldLabel}>
              Resource name
              <input className={`${profileField} mt-1`} value={resource.name} onChange={(event) => update(resource.id, { name: event.target.value })} />
            </label>
            <label className={`${profileFieldLabel} mt-2`}>
              Description
              <input className={`${profileField} mt-1`} value={resource.description} onChange={(event) => update(resource.id, { description: event.target.value })} />
            </label>
            <div className="mt-2">
              <p className={profileFieldLabel}>Document</p>
              <FileChooser
                accept=".pdf,.doc,.docx,application/pdf"
                fileName={resource.fileName}
                onFile={(file) => update(resource.id, { fileName: file.name })}
              />
            </div>
            <button
              type="button"
              className="mt-3 text-[12px] font-medium text-[#c62828]"
              onClick={() => setResources((current) => current.filter((row) => row.id !== resource.id))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={`${profileLinkAction} mt-3`} onClick={() => setResources((current) => [...current, blankResource()])}>
        <Plus className="size-4" aria-hidden />
        Add resource
      </button>
      {error ? (
        <p className="mt-2 text-[13px] leading-5 text-[#c62828]" role="alert">
          {error}
        </p>
      ) : null}
    </EditorSheet>
  );
}
