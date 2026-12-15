import { motion, useReducedMotion } from 'motion/react';
import { Skeleton } from '../../../components/ui/skeleton';
import { activeSections, listedCards, type DCustomCard, type DSection, type SiteProfileD } from '../../../data/prototype/siteProfileD';
import { SiteProfileDHeader, useSectionTabs } from '../SiteProfileDHeader';
import { SiteProfileDSections } from '../SiteProfileDSections';

export function BuilderPreview({ profile, reading, animatePins }: { profile: SiteProfileD; reading: boolean; animatePins: boolean }) {
  if (reading) {
    return (
      <div className="flex flex-col gap-3" aria-hidden>
        <Skeleton className="h-36 w-full rounded-[24px]" />
        <Skeleton className="h-28 w-full rounded-[24px]" />
        <Skeleton className="h-28 w-3/4 rounded-[24px]" />
      </div>
    );
  }
  return <PreviewFrame profile={profile} animatePins={animatePins} />;
}

function PreviewFrame({ profile, animatePins }: { profile: SiteProfileD; animatePins: boolean }) {
  const reduce = useReducedMotion();
  const cards = listedCards(profile, 'edit');
  const builtInIds = cards.filter((card) => card.builtIn).map((card) => card.id as DSection);
  const customShown = cards
    .filter((card) => !card.builtIn)
    .map((card) => profile.customCards.find((item) => item.id === card.id))
    .filter((card): card is DCustomCard => Boolean(card));
  const { rootRef, active, go } = useSectionTabs(cards.map((card) => card.id));
  const motionKey = activeSections(profile).join(',');

  return (
    <motion.div
      key={motionKey}
      ref={rootRef}
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col gap-4"
    >
      <SiteProfileDHeader profile={profile} tabs={cards} active={active} editing={false} onTab={go} onEditCover={() => undefined} />
      <PinnedLocations profile={profile} sections={builtInIds} customShown={customShown} animatePins={animatePins} />
    </motion.div>
  );
}

function PinnedLocations({
  profile,
  sections,
  customShown,
  animatePins,
}: {
  profile: SiteProfileD;
  sections: DSection[];
  customShown: DCustomCard[];
  animatePins: boolean;
}) {
  return (
    <div className={animatePins ? 'leo-pins' : undefined}>
      <SiteProfileDSections profile={profile} sections={sections} customCards={customShown} editing={false} onEdit={() => undefined} animatePins={animatePins} />
    </div>
  );
}
