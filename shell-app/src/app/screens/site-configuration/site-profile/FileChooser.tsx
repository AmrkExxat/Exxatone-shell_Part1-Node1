import { useId } from 'react';
import { profileBtnSecondary } from './profileUi';

export function FileChooser({
  accept,
  fileName,
  onFile,
}: {
  accept: string;
  fileName: string;
  onFile: (file: File) => void;
}) {
  const inputId = useId();
  return (
    <div className="mt-1 flex flex-wrap items-center gap-2">
      <input
        id={inputId}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          event.target.value = '';
        }}
      />
      <label htmlFor={inputId} className={`${profileBtnSecondary} cursor-pointer`}>
        Choose file
      </label>
      <span className="text-[13px] text-[#616161]">{fileName || 'No files chosen'}</span>
    </div>
  );
}
