import { Trash2 } from 'lucide-react';

/** Trash icon beside a card's edit icon. Disabled for cards that cannot be removed. */
export function RemoveCardButton({ label, disabled = false, onClick }: { label: string; disabled?: boolean; onClick?: () => void }) {
  return (
    <span title={disabled ? 'This card can’t be removed.' : undefined} className="inline-flex">
      <button
        type="button"
        aria-label={`Remove ${label}`}
        disabled={disabled}
        onClick={onClick}
        className="grid size-8 shrink-0 place-items-center rounded-full text-[#3f3f46] hover:bg-[#fdecea] hover:text-[#b42318] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#3f3f46]"
      >
        <Trash2 className="size-4" aria-hidden />
      </button>
    </span>
  );
}
