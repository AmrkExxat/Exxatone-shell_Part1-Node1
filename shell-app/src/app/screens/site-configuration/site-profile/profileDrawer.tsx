import { Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../components/ui/tooltip';

export const drawerSection = 'rounded-lg border border-[#e5e7eb] bg-white px-4 py-3';

export const drawerField =
  'mt-1 h-10 w-full rounded-md border border-[#e5e7eb] bg-white px-3 text-[14px] font-normal text-[#212121] outline-none focus:border-[#3f51b5]';

export function InfoTip({ label, text }: { label: string; text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" aria-label={label} className="shrink-0 text-[#757575]" onClick={(event) => event.preventDefault()}>
          <Info className="size-4" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="z-[80] max-w-[260px] border-0 bg-[#212121] text-left text-white [&>svg]:bg-[#212121] [&>svg]:fill-[#212121]">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}
