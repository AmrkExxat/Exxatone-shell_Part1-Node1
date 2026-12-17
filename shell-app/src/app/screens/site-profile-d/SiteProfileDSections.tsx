import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  ClipboardList,
  FileText,
  FolderOpen,
  GraduationCap,
  HeartPulse,
  LayoutGrid,
  MapPin,
  Medal,
  Pencil,
  Plus,
  ShieldCheck,
  Stethoscope,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { LeoMark } from './ProfileStatus';
import { SITE_LOCATIONS } from '../../data/prototype/siteLocations';
import { overviewText } from '../../data/prototype/siteProfile';
import {
  D_ACHIEVEMENT_GROUPS,
  D_FILLABLE,
  D_REQUIRED,
  D_SECTIONS,
  D_SYSTEM,
  D_SECTION_LABEL,
  includedDContacts,
  sectionFilled,
  toSiteProfileDraft,
  type DAchievementGroup,
  type DCustomCard,
  type DSection,
  type SiteProfileD,
} from '../../data/prototype/siteProfileD';
import { EditorSheet } from '../site-configuration/site-profile/EditorSheet';
import { OverviewEditor } from '../site-configuration/site-profile/OverviewEditor';
import { drawerSection } from '../site-configuration/site-profile/profileDrawer';
import { profileField } from '../site-configuration/site-profile/profileUi';
import { overviewRichClass, sanitizeOverviewHtml } from '../site-configuration/site-profile/overviewHtml';
import { LeoWriter } from './LeoAssist';
import { LeoNudge } from './LeoNudges';
import { sectionLabel, type SiteProfileEdition } from '../../data/siteProfileEdition';
import { EmptySection, LeoPendingStrip, SECTION_HINT } from './LeoReview';
import { SystemSourceStrip } from './SystemSourceStrip';
import { LocationsBlock } from './LocationsMap';
import { OpportunitiesBlock } from './OpportunitiesSection';
import { StaffBlock } from './StaffSection';
import { RemoveCardButton } from './RemoveCardButton';
import { RichTextField } from './RichTextField';

const ICON: Record<DSection, ReactNode> = {
  about: <BookOpen className="size-6" aria-hidden />,
  population: <HeartPulse className="size-6" aria-hidden />,
  locations: <MapPin className="size-6" aria-hidden />,
  capabilities: <Stethoscope className="size-6" aria-hidden />,
  placement: <ClipboardList className="size-6" aria-hidden />,
  staff: <UsersRound className="size-6" aria-hidden />,
  opportunities: <BriefcaseBusiness className="size-6" aria-hidden />,
  achievements: <Award className="size-6" aria-hidden />,
  contacts: <Users className="size-6" aria-hidden />,
  resources: <FolderOpen className="size-6" aria-hidden />,
};

const SUB = 'size-3.5';

const ACHIEVEMENT_ICON: Record<DAchievementGroup, ReactNode> = {
  Accreditations: <ShieldCheck className={SUB} aria-hidden />,
  Awards: <Medal className={SUB} aria-hidden />,
  Publications: <BookOpen className={SUB} aria-hidden />,
};

export type RemoveTarget = { kind: 'section'; id: DSection; label: string } | { kind: 'custom'; id: string; label: string };

export function SiteProfileDSections({
  edition = 'current',
  profile,
  sections,
  customCards = [],
  editing,
  onEdit,
  onEditCustom,
  onRemove,
  animatePins = false,
  nudges = false,
}: {
  edition?: SiteProfileEdition;
  profile: SiteProfileD;
  sections: DSection[];
  customCards?: DCustomCard[];
  editing: boolean;
  onEdit: (section: DSection) => void;
  onEditCustom?: (id: string) => void;
  onRemove?: (target: RemoveTarget) => void;
  animatePins?: boolean;
  /** Leo suggestion strips. Edit page only. */
  nudges?: boolean;
}) {
  return (
    <div className="flex flex-col gap-5">
      {sections.map((id) => {
        const pending = editing && profile.leoPending.includes(id);
        const empty = editing && !pending && D_FILLABLE.includes(id) && !sectionFilled(profile, id);
        const strip = pending ? (
          <LeoPendingStrip profile={profile} section={id} />
        ) : editing && D_SYSTEM.includes(id) ? (
          <SystemSourceStrip section={id} />
        ) : nudges && !empty ? (
          <LeoNudge profile={profile} section={id} onEdit={() => onEdit(id)} />
        ) : null;
        return (
          <SectionCard
            key={id}
            id={id}
            label={sectionLabel(id, edition, D_SECTION_LABEL[id])}
            onEdit={editing ? () => onEdit(id) : undefined}
            onRemove={editing && onRemove ? () => onRemove({ kind: 'section', id, label: sectionLabel(id, edition, D_SECTION_LABEL[id]) }) : undefined}
            removable={!D_REQUIRED.includes(id)}
            nudge={strip}
          >
            {empty ? (
              <EmptySection section={id} hint={edition === 'next' ? NEXT_EMPTY_HINT[id] : undefined} onAdd={() => onEdit(id)} />
            ) : (
              <SectionBody id={id} profile={profile} editing={editing} onEdit={() => onEdit(id)} animatePins={animatePins} edition={edition} />
            )}
          </SectionCard>
        );
      })}
      {customCards.map((card) => (
        <section key={card.id} id={`d-section-${card.id}`} aria-labelledby={`d-title-${card.id}`} className="scroll-mt-80 rounded-[24px] border border-[#c6c6ca] bg-white px-6 pb-6 pt-3">
          <div className="flex min-h-11 items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4 text-[#3f3f46]">
              <LayoutGrid className="size-6 shrink-0" aria-hidden />
              <h2 id={`d-title-${card.id}`} className="truncate text-[16px] font-bold leading-6 text-black">
                {card.title}
              </h2>
            </div>
            {editing && onEditCustom ? (
              <div className="flex shrink-0 items-center gap-1">
                {onRemove ? <RemoveCardButton label={card.title} onClick={() => onRemove({ kind: 'custom', id: card.id, label: card.title })} /> : null}
                <EditCardButton label={card.title} onClick={() => onEditCustom(card.id)} />
              </div>
            ) : null}
          </div>
          {overviewText(cardBodyHtml(card.body)) ? (
            <div className={`mt-4 ${overviewRichClass}`} dangerouslySetInnerHTML={{ __html: sanitizeOverviewHtml(cardBodyHtml(card.body)) }} />
          ) : (
            <p className="mt-4 text-[14px] text-[#727279]">No details yet.</p>
          )}
        </section>
      ))}
    </div>
  );
}

/** Card details are saved as HTML. Older plain text is wrapped in paragraphs. */
function cardBodyHtml(body: string) {
  if (/<\/?[a-z][\s\S]*>/i.test(body)) return body;
  return body
    .split(/\n{2,}/)
    .filter((part) => part.trim())
    .map((part) => `<p>${part.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')}</p>`)
    .join('');
}

function EditCardButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={`Edit ${label}`}
      onClick={onClick}
      className="grid size-8 shrink-0 place-items-center rounded-full text-[#3f3f46] hover:bg-[#f4f4f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
    >
      <Pencil className="size-4" aria-hidden />
    </button>
  );
}

function SectionCard({ id, label, onEdit, onRemove, removable, nudge, children }: { id: DSection; label: string; onEdit?: () => void; onRemove?: () => void; removable: boolean; nudge?: ReactNode; children: ReactNode }) {
  return (
    <section id={`d-section-${id}`} aria-labelledby={`d-title-${id}`} className="scroll-mt-80 overflow-hidden rounded-[24px] border border-[#c6c6ca] bg-white pt-3">
      <div className="flex min-h-11 items-center justify-between gap-4 px-6">
        <div className="flex min-w-0 items-center gap-4 text-[#3f3f46]">
          {ICON[id]}
          <h2 id={`d-title-${id}`} className="text-[16px] font-bold leading-6 text-black">
            {label}
          </h2>
        </div>
        {onEdit ? (
          <div className="flex shrink-0 items-center gap-1">
            {onRemove ? <RemoveCardButton label={label} disabled={!removable} onClick={onRemove} /> : null}
            <EditCardButton label={label} onClick={onEdit} />
          </div>
        ) : null}
      </div>
      <div className={`mt-3 px-6 ${nudge ? 'pb-4' : 'pb-6'}`}>{children}</div>
      {nudge}
    </section>
  );
}

function SectionBody({ id, profile, editing, onEdit, animatePins, edition }: { id: DSection; profile: SiteProfileD; editing: boolean; onEdit: () => void; animatePins: boolean; edition: SiteProfileEdition }) {
  if (id === 'about') return <AboutBody profile={profile} />;
  if (id === 'population') return <PopulationBody profile={profile} />;
  if (id === 'locations') return <LocationsBlock animatePins={animatePins} filters={!editing} />;
  if (id === 'capabilities') return <CapabilitiesBody profile={profile} edition={edition} />;
  if (id === 'placement') return <PlacementBody profile={profile} edition={edition} />;
  if (id === 'staff') return <StaffBlock profile={profile} editing={editing} />;
  if (id === 'opportunities') return <OpportunitiesBlock items={profile.opportunities} />;
  if (id === 'achievements') return <AchievementsBody profile={profile} editing={editing} onEdit={onEdit} />;
  if (id === 'contacts') return <ContactsBody profile={profile} />;
  return <ResourcesBody profile={profile} />;
}

function AboutBody({ profile }: { profile: SiteProfileD }) {
  const facts: { label: string; value: ReactNode }[] = [
    {
      label: 'Website',
      value: profile.cover.website ? (
        <a href={profile.cover.website} target="_blank" rel="noreferrer" className="text-[#3f51b5] hover:underline">
          {profile.cover.websiteLabel || profile.cover.website}
        </a>
      ) : (
        '—'
      ),
    },
    { label: 'Organisation type', value: profile.organisationType },
    { label: 'Size', value: `${SITE_LOCATIONS.length} locations` },
    { label: 'Headquarters', value: profile.cover.address || '—' },
    { label: 'Disciplines hosted', value: profile.capabilities.disciplines.join(', ') || '—' },
  ];
  return (
    <>
      {overviewText(profile.aboutHtml) ? (
        <div className={overviewRichClass} dangerouslySetInnerHTML={{ __html: sanitizeOverviewHtml(profile.aboutHtml) }} />
      ) : (
        <p className="text-[14px] text-[#727279]">Tell schools and students who you are and what a placement here is like.</p>
      )}
      <dl className="mt-5 grid gap-x-6 gap-y-4 border-t border-[#e4e1e6] pt-5 sm:grid-cols-2 lg:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.label} className="min-w-0">
            <dt className="text-[12px] leading-4 text-[#727279]">{fact.label}</dt>
            <dd className="mt-1 break-words text-[14px] font-medium leading-5 text-[#101828]">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function PopulationBody({ profile }: { profile: SiteProfileD }) {
  const summary = profile.population.summary.trim();
  const points = profile.population.points.filter((point) => point.trim());
  if (summary.includes('<')) {
    return overviewText(summary) ? (
      <div className={overviewRichClass} dangerouslySetInnerHTML={{ __html: sanitizeOverviewHtml(summary) }} />
    ) : (
      <p className="text-[14px] text-[#727279]">No patient population added yet.</p>
    );
  }
  if (!summary && !points.length) {
    return <p className="text-[14px] text-[#727279]">No patient population added yet.</p>;
  }
  return (
    <>
      {profile.population.summary.trim() ? <p className="text-[14px] leading-6 text-[#3f3f46]">{profile.population.summary}</p> : null}
      {points.length ? (
        <ul className="mt-3 flex flex-col gap-2">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-[14px] leading-5 text-[#101828]">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#3f3f46]" aria-hidden />
              {point}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

export type AboutFacts = { website: string; organisationType: string; headquarters: string; disciplines: string[] };

function factsFrom(profile: SiteProfileD): AboutFacts {
  return {
    website: profile.cover.website,
    organisationType: profile.organisationType,
    headquarters: profile.cover.address,
    disciplines: profile.capabilities.disciplines,
  };
}

export function AboutUsEditor({
  open,
  profile,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  profile: SiteProfileD;
  onOpenChange: (open: boolean) => void;
  onSave: (html: string, facts: AboutFacts) => string | null;
}) {
  const initial = factsFrom(profile);
  const [facts, setFacts] = useState(initial);
  return (
    <OverviewEditor
      open={open}
      title="About us"
      draft={toSiteProfileDraft(profile)}
      showVisibility={false}
      onOpenChange={onOpenChange}
      extraDirty={JSON.stringify(facts) !== JSON.stringify(initial)}
      assist={({ text, replace }) => <LeoWriter profile={profile} text={text} replace={replace} />}
      extra={<AboutFactsForm facts={facts} onChange={setFacts} size={`${SITE_LOCATIONS.length} locations`} />}
      onSave={(html) => onSave(html, facts)}
    />
  );
}

function AboutFactsForm({
  facts,
  onChange,
  size,
}: {
  facts: AboutFacts;
  onChange: (facts: AboutFacts) => void;
  size: string;
}) {
  const [discipline, setDiscipline] = useState('');
  function addDiscipline() {
    const next = discipline.trim();
    if (!next || facts.disciplines.some((item) => item.toLowerCase() === next.toLowerCase())) return;
    onChange({ ...facts, disciplines: [...facts.disciplines, next] });
    setDiscipline('');
  }
  return (
    <div className={drawerSection}>
      <p className="text-[14px] font-semibold text-[#212121]">Site details</p>
      <p className="mt-1 text-[12px] leading-4 text-[#727279]">Filled from this site. Correct anything that has changed, such as a new discipline or the website address.</p>
      <label className="mt-3 block text-[13px] font-semibold text-[#212121]">
        Website
        <input value={facts.website} onChange={(event) => onChange({ ...facts, website: event.target.value })} className={`${profileField} mt-1`} />
      </label>
      <label className="mt-3 block text-[13px] font-semibold text-[#212121]">
        Organisation type
        <input value={facts.organisationType} onChange={(event) => onChange({ ...facts, organisationType: event.target.value })} className={`${profileField} mt-1`} />
      </label>
      <label className="mt-3 block text-[13px] font-semibold text-[#212121]">
        Headquarters
        <input value={facts.headquarters} onChange={(event) => onChange({ ...facts, headquarters: event.target.value })} className={`${profileField} mt-1`} />
      </label>
      <div className="mt-3">
        <p className="text-[13px] font-semibold text-[#212121]">Disciplines hosted</p>
        {facts.disciplines.length ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {facts.disciplines.map((item) => (
              <li key={item} className="inline-flex items-center gap-1 rounded-full border border-[#c6c6ca] bg-white py-1 pl-3 pr-1.5 text-[12px] font-medium text-[#3f3f46]">
                {item}
                <button
                  type="button"
                  aria-label={`Remove ${item}`}
                  onClick={() => onChange({ ...facts, disciplines: facts.disciplines.filter((existing) => existing !== item) })}
                  className="grid size-4 place-items-center rounded-full text-[#727279] hover:bg-[#f4f4f5]"
                >
                  <X className="size-3" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-2 flex items-center gap-2">
          <input
            value={discipline}
            aria-label="Add a discipline"
            placeholder="Add a discipline"
            onChange={(event) => setDiscipline(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              addDiscipline();
            }}
            className={profileField}
          />
          <button type="button" onClick={addDiscipline} disabled={!discipline.trim()} className="inline-flex h-10 shrink-0 items-center gap-1 rounded-md border border-[#e5e7eb] bg-white px-3 text-[13px] font-medium text-[#3f51b5] hover:bg-[#f5f6fc] disabled:opacity-50">
            <Plus className="size-4" aria-hidden />
            Add
          </button>
        </div>
      </div>
      <p className="mt-3 text-[13px] text-[#212121]">
        <span className="block font-semibold">Size</span>
        <span className="mt-1 block">{size}</span>
        <span className="mt-0.5 block text-[12px] text-[#727279]">Auto-fetched from this site’s locations</span>
      </p>
    </div>
  );
}

const NEXT_EMPTY_HINT: Partial<Record<DSection, string>> = {
  capabilities: 'Disciplines, specialisation types, programme types, and patient population.',
  placement: 'Guideline description, plus compliance and onboarding.',
  achievements: 'Accreditations, awards, and recognitions.',
};

function ChipGroup({ title, items, icon }: { title: string; items: string[]; icon: ReactNode }) {
  return (
    <div>
      <h3 className="text-[14px] font-semibold leading-5 text-[#101828]">{title}</h3>
      {items.length ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {items.map((item) => (
            <li key={item} className="inline-flex items-center gap-1.5 rounded-full border border-[#c6c6ca] bg-white px-2.5 py-1 text-[12px] font-medium leading-4 text-[#3f3f46]">
              <span className="text-[#5e5e66]">{icon}</span>
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-[13px] text-[#727279]">None added yet.</p>
      )}
    </div>
  );
}

function CapabilitiesBody({ profile, edition }: { profile: SiteProfileD; edition: SiteProfileEdition }) {
  const { specialties, disciplines, placementTypes } = profile.capabilities;
  if (edition !== 'next') {
    return (
      <div className="flex flex-col gap-5">
        <ChipGroup title="Specialties" items={specialties} icon={<Stethoscope className="size-3.5" strokeWidth={1.5} aria-hidden />} />
        <ChipGroup title="Disciplines hosted" items={disciplines} icon={<GraduationCap className="size-3.5" strokeWidth={1.5} aria-hidden />} />
        <ChipGroup title="Placement types" items={placementTypes} icon={<CalendarDays className="size-3.5" strokeWidth={1.5} aria-hidden />} />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <ChipGroup title="Disciplines" items={disciplines} icon={<GraduationCap className="size-3.5" strokeWidth={1.5} aria-hidden />} />
      <ChipGroup title="Specialisation Types" items={specialties} icon={<Stethoscope className="size-3.5" strokeWidth={1.5} aria-hidden />} />
      <ChipGroup title="Programme Types" items={placementTypes} icon={<CalendarDays className="size-3.5" strokeWidth={1.5} aria-hidden />} />
      <div className="border-t border-[#e4e1e6] pt-5">
        <h3 className="text-[14px] font-semibold leading-5 text-[#101828]">Patient Population</h3>
        <div className="mt-2">
          <PopulationBody profile={profile} />
        </div>
      </div>
    </div>
  );
}

function ItemRow({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-[6px] bg-[#f4f4f5] text-[#3f3f46]">{icon}</span>
      <div className="min-w-0 pt-0.5">
        <p className="text-[14px] font-bold leading-5 text-[#101828]">{title}</p>
        <div className="mt-1 text-[13px] leading-5 text-[#545454]">{children}</div>
      </div>
    </li>
  );
}

function PlacementBody({ profile, edition }: { profile: SiteProfileD; edition: SiteProfileEdition }) {
  const { onboarding, rotationLength, capacity, scheduling } = profile.placement;
  if (edition === 'next') {
    const description = [rotationLength, capacity, scheduling].map((item) => item.trim()).filter(Boolean);
    const rows = [
      { title: 'Guideline description', text: description.join(' ') },
      { title: 'Compliance and onboarding', text: onboarding.trim() },
    ].filter((row) => row.text);
    if (!rows.length) return <p className="text-[14px] text-[#727279]">No rotation guidelines yet.</p>;
    return (
      <ul className="flex flex-col gap-4">
        {rows.map((row) => (
          <li key={row.title}>
            <p className="text-[14px] font-bold leading-5 text-[#101828]">{row.title}</p>
            <p className="mt-1 text-[14px] leading-6 text-[#3f3f46]">{row.text}</p>
          </li>
        ))}
      </ul>
    );
  }
  const rows = [
    { title: 'Onboarding requirements', text: onboarding, icon: <ShieldCheck className={SUB} aria-hidden /> },
    { title: 'Typical rotation length', text: rotationLength, icon: <CalendarRange className={SUB} aria-hidden /> },
    { title: 'Student capacity per term', text: capacity, icon: <UsersRound className={SUB} aria-hidden /> },
    { title: 'Scheduling', text: scheduling, icon: <CalendarClock className={SUB} aria-hidden /> },
  ].filter((row) => row.text.trim());
  if (!rows.length) return <p className="text-[14px] text-[#727279]">No placement information yet.</p>;
  return (
    <ul className="flex flex-col gap-4">
      {rows.map((row) => (
        <ItemRow key={row.title} icon={row.icon} title={row.title}>
          {row.text}
        </ItemRow>
      ))}
    </ul>
  );
}

function AchievementsBody({ profile, editing, onEdit }: { profile: SiteProfileD; editing: boolean; onEdit: () => void }) {
  if (!profile.achievements.length) {
    return (
      <div className="rounded-[12px] border border-dashed border-[#c6c6ca] bg-[#fafafa] px-4 py-5 text-center">
        <p className="text-[14px] font-medium text-[#3f3f46]">No achievements added yet.</p>
        <p className="mt-1 text-[13px] text-[#727279]">Accreditations, awards, and publications help schools trust a placement site.</p>
        {editing ? (
          <button type="button" onClick={onEdit} className="mt-3 text-[13px] font-semibold text-[#3f51b5] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]">
            Add achievements
          </button>
        ) : null}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      {D_ACHIEVEMENT_GROUPS.map((group) => {
        const items = profile.achievements.filter((item) => item.group === group);
        if (!items.length) return null;
        return (
          <div key={group}>
            <h3 className="text-[14px] font-semibold leading-5 text-[#101828]">{group}</h3>
            <ul className="mt-3 flex flex-col gap-4">
              {items.map((item) => (
                <ItemRow key={item.id} icon={ACHIEVEMENT_ICON[group]} title={item.title}>
                  <span className="text-[12px] text-[#727279]">{[item.source, item.year].filter(Boolean).join(' · ')}</span>
                </ItemRow>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function ContactsBody({ profile }: { profile: SiteProfileD }) {
  const contacts = includedDContacts(profile);
  if (!contacts.length) return <p className="text-[14px] text-[#727279]">No contacts on the profile yet.</p>;
  return (
    <ul className="flex flex-wrap items-start gap-3">
      {contacts.map((contact) => (
        <li key={contact.id} className="flex w-max max-w-full gap-3 rounded-[8px] border border-[#e4e1e6] p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f4f4f5] text-[13px] font-semibold text-[#3f3f46]">{initials(contact.name)}</span>
          <div className="min-w-0">
            <p className="text-[14px] font-semibold leading-5 text-[#101828]">{contact.name}</p>
            {contact.designation ? <p className="text-[12px] leading-4 text-[#727279]">{contact.designation}</p> : null}
            {contact.email ? (
              <a href={`mailto:${contact.email}`} className="mt-1 block whitespace-nowrap text-[13px] text-[#3f51b5] hover:underline">
                {contact.email}
              </a>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

function ResourcesBody({ profile }: { profile: SiteProfileD }) {
  if (!profile.resources.length) return <p className="text-[14px] text-[#727279]">No resources shared yet.</p>;
  return (
    <ul className="flex flex-col gap-4">
      {profile.resources.map((resource) => (
        <ItemRow key={resource.id} icon={<FileText className={SUB} aria-hidden />} title={resource.name}>
          {resource.description ? <span className="block">{resource.description}</span> : null}
          {resource.fileName ? <span className="mt-0.5 block text-[12px] text-[#3f51b5]">{resource.fileName}</span> : null}
        </ItemRow>
      ))}
    </ul>
  );
}

export function CustomCardEditor({
  open,
  card,
  existing = false,
  removedSections = [],
  onRestoreSection,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  card: DCustomCard;
  existing?: boolean;
  removedSections?: DSection[];
  onRestoreSection?: (id: DSection, withLeo: boolean) => void;
  onOpenChange: (open: boolean) => void;
  onSave: (card: DCustomCard) => string | null;
}) {
  const initialBody = cardBodyHtml(card.body);
  const [title, setTitle] = useState(card.title);
  const [body, setBody] = useState(initialBody);
  const [error, setError] = useState('');
  const restorable = existing ? [] : D_SECTIONS.filter((id) => removedSections.includes(id));

  return (
    <EditorSheet
      open={open}
      onOpenChange={onOpenChange}
      title={existing ? 'Edit section' : 'Add a section'}
      description={
        restorable.length
          ? 'Bring back a standard section you removed earlier, or add a custom card of your own.'
          : 'Shown after the built-in cards. Preview and share include it when the card limit allows.'
      }
      isDirty={title !== card.title || body !== initialBody}
      onSave={() => {
        const details = overviewText(body) ? sanitizeOverviewHtml(body) : '';
        const message = onSave({ ...card, title: title.trim(), body: details });
        if (message) {
          setError(message);
          return;
        }
        onOpenChange(false);
      }}
    >
      {restorable.length > 0 && onRestoreSection ? (
        <div className={`${drawerSection} mb-4`}>
          <p className="text-[14px] font-semibold text-[#212121]">Standard sections</p>
          <p className="mt-1 text-[12px] leading-4 text-[#727279]">Removed from this profile. Bring one back in its standard spot.</p>
          <ul className="mt-3 flex flex-col gap-2.5" aria-label="Removed standard sections">
            {restorable.map((id) => (
              <li key={id} className="rounded-[12px] border border-[#e4e1e6] bg-white p-3">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 text-[#3f3f46] [&>svg]:size-5">{ICON[id]}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold leading-5 text-[#101828]">{D_SECTION_LABEL[id]}</p>
                    {SECTION_HINT[id] ? <p className="mt-0.5 text-[12px] leading-4 text-[#727279]">{SECTION_HINT[id]}</p> : null}
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onRestoreSection(id, true);
                          onOpenChange(false);
                        }}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[color-mix(in_srgb,var(--leo-brand)_32%,white)] bg-[color-mix(in_srgb,var(--leo-brand)_7%,white)] px-3 text-[12px] font-semibold text-leo-brand hover:bg-[color-mix(in_srgb,var(--leo-brand)_12%,white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--leo-cta-focus)]"
                      >
                        <LeoMark className="size-4 text-leo-brand" />
                        Draft with Leo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onRestoreSection(id, false);
                          onOpenChange(false);
                        }}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#c6c6ca] bg-white px-3 text-[12px] font-medium text-[#3f3f46] hover:bg-[#f4f4f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3f51b5]"
                      >
                        <Plus className="size-3.5" aria-hidden />
                        Add empty
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className={drawerSection}>
        {restorable.length > 0 ? <p className="mb-3 text-[14px] font-semibold text-[#212121]">Create a custom section</p> : null}
        <label className="block text-[13px] font-semibold text-[#212121]">
          Title
          <input value={title} onChange={(event) => setTitle(event.target.value)} className={`mt-1 ${profileField}`} />
        </label>
        <p className="mb-1 mt-3 text-[13px] font-semibold text-[#212121]">Details</p>
        <RichTextField value={initialBody} onChange={setBody} label="Details" />
        {error ? <p className="mt-2 text-[13px] text-[#b42318]">{error}</p> : null}
      </div>
    </EditorSheet>
  );
}
