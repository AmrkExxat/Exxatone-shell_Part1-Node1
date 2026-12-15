import CharacterCount from '@tiptap/extension-character-count';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import TaskItem from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Heading1,
  Heading2,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  RemoveFormatting,
  Strikethrough,
  Underline as UnderlineIcon,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '../../../components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../components/ui/tooltip';
import { overviewText, type SiteProfileDraft, type Visibility } from '../../../data/prototype/siteProfile';
import { EditorSheet } from './EditorSheet';
import { drawerSection } from './profileDrawer';
import { sanitizeOverviewHtml } from './overviewHtml';
import { VisibilitySelector } from './VisibilitySelector';

const LIMIT = 2000;

export function OverviewEditor({
  open,
  draft,
  onOpenChange,
  onSave,
  showVisibility = true,
  title = 'Overview',
  assist,
  extra,
  extraDirty = false,
}: {
  open: boolean;
  draft: SiteProfileDraft;
  onOpenChange: (open: boolean) => void;
  onSave: (html: string, visibility: Visibility) => string | null;
  showVisibility?: boolean;
  title?: string;
  /** Rendered above the formatting toolbar; `replace` swaps the editor content without saving. */
  assist?: (tools: { text: string; replace: (html: string) => void }) => ReactNode;
  /** Rendered under the editor and saved with the same Save button. */
  extra?: ReactNode;
  extraDirty?: boolean;
}) {
  const [visibility, setVisibility] = useState(draft.visibility.overview);
  const [html, setHtml] = useState(draft.overviewHtml);
  const [error, setError] = useState('');
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2] } }),
      Underline,
      Link.configure({ openOnClick: false, autolink: false }),
      TaskList,
      TaskItem.configure({ nested: true }),
      CharacterCount.configure({ limit: LIMIT }),
      Placeholder.configure({ placeholder: 'Enter site overview...' }),
    ],
    content: draft.overviewHtml || '<p></p>',
    onUpdate: ({ editor: current }) => setHtml(current.getHTML()),
    editorProps: {
      attributes: {
        'aria-label': 'Overview',
        class: 'min-h-36 px-3 py-2 text-[14px] leading-6 text-[#212121] outline-none',
      },
    },
  });
  useEffect(() => {
    if (!open || !editor) return;
    setVisibility(draft.visibility.overview);
    setHtml(draft.overviewHtml);
    editor.commands.setContent(draft.overviewHtml || '<p></p>', false);
  }, [open, editor, draft.overviewHtml, draft.visibility.overview]);
  const count = editor?.storage.characterCount.characters() ?? 0;

  function save() {
    if (!editor) return;
    const message = onSave(sanitizeOverviewHtml(editor.getHTML()), visibility);
    setError(message ?? '');
    if (!message) onOpenChange(false);
  }

  return (
    <EditorSheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={showVisibility ? 'One rich-text area for the whole section. Visibility applies to all of it.' : 'One rich-text area for the whole section.'}
      isDirty={extraDirty || visibility !== draft.visibility.overview || html !== draft.overviewHtml}
      onSave={save}
    >
      {showVisibility ? <VisibilitySelector name={title} value={visibility} onChange={setVisibility} /> : null}
      <div className={`${drawerSection} mt-3`}>
        {assist ? (
          <div className="mb-3">
            {assist({
              text: overviewText(html),
              replace: (next) => {
                editor?.commands.setContent(next, true);
              },
            })}
          </div>
        ) : null}
        <div className="overflow-hidden rounded-md border border-[#e5e7eb]">
          <div className="flex flex-wrap items-center gap-1 border-b border-[#e5e7eb] bg-[#f8f9fb] px-2 py-1.5" role="toolbar" aria-label="Overview formatting">
            <Tool editor={editor} label="Bold" active={Boolean(editor?.isActive('bold'))} onClick={() => editor?.chain().focus().toggleBold().run()} icon={<Bold className="size-4" />} />
            <Tool editor={editor} label="Italic" active={Boolean(editor?.isActive('italic'))} onClick={() => editor?.chain().focus().toggleItalic().run()} icon={<Italic className="size-4" />} />
            <Tool editor={editor} label="Underline" active={Boolean(editor?.isActive('underline'))} onClick={() => editor?.chain().focus().toggleUnderline().run()} icon={<UnderlineIcon className="size-4" />} />
            <Tool editor={editor} label="Strikethrough" active={Boolean(editor?.isActive('strike'))} onClick={() => editor?.chain().focus().toggleStrike().run()} icon={<Strikethrough className="size-4" />} />
            <span className="mx-1 h-5 w-px bg-[#e5e7eb]" />
            <Tool editor={editor} label="Heading 1" active={Boolean(editor?.isActive('heading', { level: 1 }))} onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()} icon={<Heading1 className="size-4" />} />
            <Tool editor={editor} label="Heading 2" active={Boolean(editor?.isActive('heading', { level: 2 }))} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} icon={<Heading2 className="size-4" />} />
            <BlockMenu editor={editor} />
            <span className="mx-1 h-5 w-px bg-[#e5e7eb]" />
            <Tool editor={editor} label="Numbered list" active={Boolean(editor?.isActive('orderedList'))} onClick={() => editor?.chain().focus().toggleOrderedList().run()} icon={<ListOrdered className="size-4" />} />
            <Tool editor={editor} label="Bulleted list" active={Boolean(editor?.isActive('bulletList'))} onClick={() => editor?.chain().focus().toggleBulletList().run()} icon={<List className="size-4" />} />
            <Tool editor={editor} label="Checklist" active={Boolean(editor?.isActive('taskList'))} onClick={() => editor?.chain().focus().toggleTaskList().run()} icon={<ListChecks className="size-4" />} />
            <LinkTool editor={editor} />
            <Tool editor={editor} label="Clear formatting" active={false} onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()} icon={<RemoveFormatting className="size-4" />} />
          </div>
          <EditorContent editor={editor} className="[&_a]:text-[#3f51b5] [&_a]:underline [&_p+p]:mt-2" />
        </div>
        <p className="mt-1 text-right text-[12px] text-[#757575]">{count}/{LIMIT} characters</p>
      </div>
      {extra ? <div className="mt-3">{extra}</div> : null}
      {error ? (
        <p className="mt-2 text-[13px] leading-5 text-[#c62828]" role="alert">
          {error}
        </p>
      ) : null}
    </EditorSheet>
  );
}

export function Tool({ label, active, onClick, icon }: { editor: Editor | null; label: string; active: boolean; onClick: () => void; icon: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={active}
          className={active ? 'grid size-8 place-items-center rounded-md bg-[#e8eaf6] text-[#283593]' : 'grid size-8 place-items-center rounded-md text-[#424242] hover:bg-[#f5f5f5]'}
          onClick={onClick}
        >
          {icon}
        </button>
      </TooltipTrigger>
      <TooltipContent className="z-[80]">{label}</TooltipContent>
    </Tooltip>
  );
}

export function BlockMenu({ editor }: { editor: Editor | null }) {
  const current = editor?.isActive('heading', { level: 1 }) ? 'Heading 1' : editor?.isActive('heading', { level: 2 }) ? 'Heading 2' : 'Normal';
  return (
    <label className="inline-flex items-center gap-1 text-[13px] text-[#212121]">
      <span className="sr-only">Paragraph style</span>
      <select
        aria-label="Paragraph style"
        value={current}
        onChange={(event) => {
          const value = event.target.value;
          if (value === 'Normal') editor?.chain().focus().setParagraph().run();
          if (value === 'Heading 1') editor?.chain().focus().setHeading({ level: 1 }).run();
          if (value === 'Heading 2') editor?.chain().focus().setHeading({ level: 2 }).run();
        }}
        className="h-8 rounded-md border border-[#e5e7eb] bg-white px-2 text-[13px]"
      >
        <option>Normal</option>
        <option>Heading 1</option>
        <option>Heading 2</option>
      </select>
    </label>
  );
}

export function LinkTool({ editor }: { editor: Editor | null }) {
  const [url, setUrl] = useState('');
  const [range, setRange] = useState<{ from: number; to: number } | null>(null);
  function remember() {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    setRange({ from, to });
    setUrl(String(editor.getAttributes('link').href ?? ''));
  }
  function apply() {
    if (!editor || !range) return;
    const trimmed = url.trim();
    if (!trimmed) {
      editor.chain().focus().setTextSelection(range).unsetLink().run();
      return;
    }
    const href = /^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const selected = editor.state.doc.textBetween(range.from, range.to, ' ').trim();
    const label = selected || href.replace(/^https?:\/\//i, '').replace(/\/$/, '');
    const link = editor.schema.marks.link.create({ href });
    const paragraph = editor.schema.nodes.paragraph.create(null, editor.schema.text(label, [link]));
    editor.chain().focus().command(({ tr, dispatch }) => {
      if (dispatch) tr.insert(tr.doc.content.size, paragraph);
      return true;
    }).run();
  }
  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <button type="button" aria-label="Link" aria-pressed={Boolean(editor?.isActive('link'))} onMouseDown={remember} className={editor?.isActive('link') ? 'grid size-8 place-items-center rounded-md bg-[#e8eaf6] text-[#283593]' : 'grid size-8 place-items-center rounded-md text-[#424242] hover:bg-[#f5f5f5]'}>
              <Link2 className="size-4" />
            </button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent className="z-[80]">Link</TooltipContent>
      </Tooltip>
      <PopoverContent className="z-[80] w-72 p-3">
        <label className="text-[12px] font-medium text-[#616161]" htmlFor="overview-link-url">
          Link
          <input id="overview-link-url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" className="mt-1 h-9 w-full rounded-md border border-[#e5e7eb] px-2 text-[13px] outline-none focus:border-[#3f51b5]" />
        </label>
        <div className="mt-2 flex justify-end gap-2">
          <button type="button" className="text-[13px] text-[#616161]" onClick={() => range && editor?.chain().focus().setTextSelection(range).unsetLink().run()}>
            Remove
          </button>
          <button type="button" className="rounded-md bg-[#3f51b5] px-3 py-1 text-[13px] text-white" onClick={apply}>
            Apply
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
