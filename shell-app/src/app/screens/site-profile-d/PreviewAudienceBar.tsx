import { Globe, Info, Users } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../components/ui/tooltip';
import type { DAudience, DPreviewSummary, SiteProfileD } from '../../data/prototype/siteProfileD';

function plural(count: number, one: string, many: string) {
  return count === 1 ? one : many;
}

/** One short line that says who the preview is for and whether every card is visible to them. */
export function previewCopy(audience: DAudience, publicSettingOn: boolean, summary: DPreviewSummary) {
  const { total, shown, hiddenByPending, hiddenByEmpty, hiddenByVisibility, hiddenByLimit } = summary;
  const hidden = hiddenByPending + hiddenByEmpty + hiddenByVisibility + hiddenByLimit;
  const reasons: string[] = [];
  if (hiddenByPending) reasons.push(`${hiddenByPending} awaiting your review`);
  if (hiddenByEmpty) reasons.push(`${hiddenByEmpty} not added yet`);
  if (audience === 'public' && hiddenByVisibility) reasons.push(`${hiddenByVisibility} switched off in Overall public visibility`);
  if (hiddenByLimit) reasons.push(`${hiddenByLimit} over the card limit`);
  const all = `all ${total} ${plural(total, 'card is', 'cards are')} visible`;
  const some = `${shown} of ${total} cards visible. Hidden: ${reasons.join(', ')}.`;

  if (audience === 'public') {
    return hidden ? { allVisible: false, text: `Public link: ${some}` } : { allVisible: true, text: `Public link: ${all}, no sign-in needed.` };
  }
  if (!publicSettingOn) {
    return {
      allVisible: !hidden,
      text: hidden
        ? `Overall public visibility is off, so only people signed in to Exxat One can view this profile. ${some}`
        : `Overall public visibility is off, so only people signed in to Exxat One can view this profile. ${all[0].toUpperCase()}${all.slice(1)}.`,
    };
  }
  return hidden ? { allVisible: false, text: `Exxat member view: ${some}` } : { allVisible: true, text: `Exxat member view: ${all}.` };
}

export function PreviewAudienceBar({
  profile,
  audience,
  summary,
  onAudience,
}: {
  profile: SiteProfileD;
  audience: DAudience;
  summary: DPreviewSummary;
  onAudience: (audience: DAudience) => void;
}) {
  const publicOn = profile.showVisibilitySettings;
  const copy = previewCopy(audience, publicOn, summary);
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="flex shrink-0 items-center gap-1.5">
        <span className="text-[13px] font-medium text-[#3f3f46]">Preview as</span>
        <div role="radiogroup" aria-label="Preview as" className="inline-flex rounded-[8px] border border-[#c6c6ca] bg-white p-0.5">
          <Segment checked={audience === 'member'} onClick={() => onAudience('member')} icon={<Users className="size-3.5" aria-hidden />} label="Exxat member" />
          <Segment
            checked={audience === 'public'}
            disabled={!publicOn}
            title={publicOn ? undefined : 'Turn on Overall public visibility to preview the public link.'}
            onClick={() => onAudience('public')}
            icon={<Globe className="size-3.5" aria-hidden />}
            label="Public"
          />
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="About preview audiences"
              className="-ml-0.5 grid size-6 place-items-center rounded-full text-[#545454] hover:bg-[#ececf0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
            >
              <Info className="size-4" aria-hidden />
            </button>
          </TooltipTrigger>
          <TooltipContent className="z-[80] max-w-[260px] text-left text-[12px] leading-[18px] text-pretty">
            <div className="flex flex-col gap-2">
              <p>
                <strong className="font-semibold">Exxat member:</strong> people signed in to Exxat One see every kept card, up to the card limit.
              </p>
              <p>
                <strong className="font-semibold">Public:</strong> anyone with the link sees kept cards switched on in Overall public visibility.
              </p>
              <p className="opacity-90">Drafts awaiting review and empty sections stay hidden until you keep or fill them.</p>
            </div>
          </TooltipContent>
        </Tooltip>
      </div>
      <span aria-hidden className="hidden h-5 w-px shrink-0 bg-[#c6c6ca] sm:block" />
      <p role="status" className={`min-w-0 flex-1 text-[13px] font-medium leading-5 ${copy.allVisible ? 'text-[#0f5c3a]' : 'text-[#7a5200]'}`}>
        {copy.text}
      </p>
    </div>
  );
}

function Segment({
  checked,
  disabled = false,
  title,
  onClick,
  icon,
  label,
}: {
  checked: boolean;
  disabled?: boolean;
  title?: string;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      disabled={disabled}
      title={title}
      onClick={onClick}
      className={`inline-flex h-7 items-center gap-1.5 rounded-[6px] px-2.5 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5] disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-[#e8e8ec] font-semibold text-[#101828]' : 'font-medium text-[#3f3f46] hover:bg-[#f4f4f5]'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
