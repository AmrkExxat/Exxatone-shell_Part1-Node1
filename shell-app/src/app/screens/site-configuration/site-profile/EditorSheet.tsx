import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../../components/ui/alert-dialog';
import { Sheet, SheetContent, SheetTitle } from '../../../components/ui/sheet';
import { partnersFont } from '../../partners/partnersTypography';

export function EditorSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSave,
  saveLabel = 'Save',
  isDirty = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
  onSave?: () => void;
  saveLabel?: string;
  isDirty?: boolean;
}) {
  const [confirmClose, setConfirmClose] = useState(false);

  function requestClose() {
    if (isDirty) setConfirmClose(true);
    else onOpenChange(false);
  }

  return (
    <>
      <Sheet open={open} onOpenChange={(next) => (next ? onOpenChange(true) : requestClose())}>
        <SheetContent
          side="right"
          className={`${partnersFont} w-full gap-0 overflow-hidden bg-[#f3f4f6] p-0 sm:max-w-[720px] [&>button]:hidden`}
          onEscapeKeyDown={(event) => {
            if (!isDirty) return;
            event.preventDefault();
            setConfirmClose(true);
          }}
          onPointerDownOutside={(event) => {
            if (!isDirty) return;
            event.preventDefault();
            setConfirmClose(true);
          }}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-3 border-b border-[#e5e7eb] bg-white px-4 py-3">
              <button
                type="button"
                aria-label="Close"
                onClick={requestClose}
                className="grid size-9 shrink-0 place-items-center rounded-md bg-[#f3f4f6] text-[#424242] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
              >
                <X className="size-4" />
              </button>
              <div className="min-w-0 flex-1">
                <SheetTitle className="text-[16px] font-semibold text-[#212121]">{title}</SheetTitle>
                <p className="truncate text-[13px] text-[#757575]">{description}</p>
              </div>
              {onSave ? (
                <button type="button" className="h-9 shrink-0 rounded-md bg-[#3f51b5] px-4 text-[13px] font-medium text-white hover:bg-[#3544a5]" onClick={onSave}>
                  {saveLabel}
                </button>
              ) : null}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{children}</div>
          </div>
        </SheetContent>
      </Sheet>
      <AlertDialog open={confirmClose} onOpenChange={setConfirmClose}>
        <AlertDialogContent className={partnersFont}>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
            <AlertDialogDescription>Your edits haven't been saved. If you close now, they're lost.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction
              className="bg-[#3f51b5] text-white hover:bg-[#3f51b5]"
              onClick={() => {
                setConfirmClose(false);
                onOpenChange(false);
              }}
            >
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
