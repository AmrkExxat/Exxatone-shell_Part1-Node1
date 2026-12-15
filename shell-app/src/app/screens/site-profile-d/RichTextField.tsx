import CharacterCount from '@tiptap/extension-character-count';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import TaskItem from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Heading1, Heading2, Italic, List, ListChecks, ListOrdered, RemoveFormatting, Strikethrough, Underline as UnderlineIcon } from 'lucide-react';
import { BlockMenu, LinkTool, Tool } from '../site-configuration/site-profile/OverviewEditor';

const LIMIT = 2000;

/** The same rich-text editor as About us, for a single field inside a drawer. */
export function RichTextField({
  value,
  onChange,
  label,
  placeholder = 'Add the details for this card...',
}: {
  value: string;
  onChange: (html: string) => void;
  label: string;
  placeholder?: string;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2] } }),
      Underline,
      Link.configure({ openOnClick: false, autolink: false }),
      TaskList,
      TaskItem.configure({ nested: true }),
      CharacterCount.configure({ limit: LIMIT }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || '<p></p>',
    onUpdate: ({ editor: current }) => onChange(current.getHTML()),
    editorProps: {
      attributes: {
        'aria-label': label,
        class: 'min-h-36 px-3 py-2 text-[14px] leading-6 text-[#212121] outline-none',
      },
    },
  });
  const count = editor?.storage.characterCount.characters() ?? 0;

  return (
    <div>
      <div className="overflow-hidden rounded-md border border-[#e5e7eb]">
        <div className="flex flex-wrap items-center gap-1 border-b border-[#e5e7eb] bg-[#f8f9fb] px-2 py-1.5" role="toolbar" aria-label={`${label} formatting`}>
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
      <p className="mt-1 text-right text-[12px] text-[#757575]">
        {count}/{LIMIT} characters
      </p>
    </div>
  );
}
