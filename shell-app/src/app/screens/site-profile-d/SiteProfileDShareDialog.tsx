import { Check, Globe, Users } from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import type { DAudience } from '../../data/prototype/siteProfileD';
import { profileBtnSecondary } from '../site-configuration/site-profile/profileUi';

export function SiteProfileDShareDialog({
  open,
  url,
  audience,
  publicAvailable,
  shown,
  total,
  onOpenChange,
}: {
  open: boolean;
  url: string;
  /** Who the link is for, matching the audience being previewed. */
  audience: DAudience;
  /** True when Overall public visibility is on, so a public link exists. */
  publicAvailable: boolean;
  shown: number;
  total: number;
  onOpenChange: (open: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);
  const isPublic = audience === 'public';
  const cardLine = shown === total ? `All ${total} cards are visible.` : `${shown} of ${total} cards are visible.`;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Share this profile</DialogTitle>
          <DialogDescription>
            {isPublic
              ? 'Anyone with this link can view the profile. No Exxat sign-in is required.'
              : 'This link opens the profile for people signed in to Exxat One.'}
          </DialogDescription>
        </DialogHeader>
        <p className="flex items-center gap-2 rounded-[8px] border border-[#e4e1e6] bg-[#f8f9fb] px-3 py-2 text-[13px] leading-5 text-[#3f3f46]">
          {isPublic ? <Globe className="size-4 shrink-0 text-[#0277bd]" aria-hidden /> : <Users className="size-4 shrink-0 text-[#545454]" aria-hidden />}
          <span>
            <span className="font-semibold">{isPublic ? 'Public link' : 'Exxat member link'}</span>
            {' · '}
            {cardLine}
            {shown !== total
              ? isPublic
                ? ' Unkept, empty, switched-off, or over-limit cards stay hidden.'
                : ' Unkept, empty, or over-limit cards stay hidden.'
              : ''}
          </span>
        </p>
        <div className="flex items-center gap-2">
          <input readOnly value={url} aria-label="Profile link" className="h-9 min-w-0 flex-1 rounded-md border border-[#e5e7eb] bg-[#f8f9fb] px-2 text-[12px] text-[#424242]" />
          <button
            type="button"
            className={copied ? 'inline-flex h-9 items-center gap-1 rounded-[6px] bg-[#11ac78] px-3 text-[13px] font-semibold text-white transition-colors' : `${profileBtnSecondary} transition-colors`}
            onClick={() => {
              void navigator.clipboard?.writeText(url);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? <Check className="size-4" aria-hidden /> : null}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        {!isPublic && publicAvailable ? (
          <p className="text-[12px] leading-4 text-[#727279]">Overall public visibility is on. Switch the preview to Public to share the public link instead.</p>
        ) : null}
        {!publicAvailable ? (
          <p className="text-[12px] leading-4 text-[#727279]">Turn on Overall public visibility if people without an Exxat sign-in should be able to open this profile.</p>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
