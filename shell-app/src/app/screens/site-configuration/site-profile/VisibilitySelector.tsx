import { visibilityLabel, type Visibility } from '../../../data/prototype/siteProfile';
import { drawerSection, InfoTip } from './profileDrawer';

const OPTIONS: { id: Visibility; hint: string }[] = [
  { id: 'school', hint: 'Schools signed in to Exxat One.' },
  { id: 'public', hint: 'Anyone with the public link.' },
  { id: 'both', hint: 'Schools and the public.' },
];

export function VisibilitySelector({
  value,
  onChange,
  name,
  disabled = false,
}: {
  value: Visibility;
  onChange: (value: Visibility) => void;
  name: string;
  disabled?: boolean;
}) {
  return (
    <section className={`${drawerSection} ${disabled ? 'pointer-events-none opacity-50' : ''}`} aria-disabled={disabled || undefined}>
      <div className="flex items-center gap-2">
        <span className="text-[14px] font-semibold text-[#212121]">Visible to</span>
        <InfoTip label={`About ${name} visibility`} text="This choice covers the whole section. It does not publish the profile." />
      </div>
      <fieldset className="mt-3" disabled={disabled}>
        <legend className="sr-only">{name} visibility</legend>
        {OPTIONS.map((option) => (
          <label key={option.id} className="mt-3 flex items-start gap-2 first:mt-0">
            <input
              type="radio"
              name={`${name}-visibility`}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="mt-0.5 size-3.5 accent-[#3f51b5]"
            />
            <span>
              <span className="block text-[13px] font-medium leading-5 text-[#212121]">{visibilityLabel(option.id)}</span>
              <span className="block text-[12px] leading-4 text-[#616161]">{option.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
