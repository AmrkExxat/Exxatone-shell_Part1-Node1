import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import {
  createStoredSiteProfileD,
  hydrateSiteProfileD,
  SITE_PROFILE_D_STORAGE_KEY,
  type SiteProfileD,
  type StoredSiteProfileD,
} from './prototype/siteProfileD';
import { editionFromPath, SITE_PROFILE_NEXT_STORAGE_KEY, type SiteProfileEdition } from './siteProfileEdition';

type Store = Record<string, StoredSiteProfileD>;

type SiteProfileDContextValue = {
  edition: SiteProfileEdition;
  /** The open edition, unless a caller asks for the other saved profile. */
  profileFor: (siteId: string, edition?: SiteProfileEdition) => StoredSiteProfileD;
  update: (siteId: string, recipe: (draft: SiteProfileD) => SiteProfileD) => void;
  /** In-memory only. A refresh or Reset Database clears it. */
  markPreviewed: (siteId: string) => void;
  isShareUnlocked: (siteId: string) => boolean;
};

const SiteProfileDContext = createContext<SiteProfileDContextValue | null>(null);

const STORAGE_KEY: Record<SiteProfileEdition, string> = {
  current: SITE_PROFILE_D_STORAGE_KEY,
  next: SITE_PROFILE_NEXT_STORAGE_KEY,
};

function loadStore(key: string): Store {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const store: Store = {};
    Object.entries(parsed).forEach(([siteId, value]) => {
      store[siteId] = hydrateSiteProfileD(value);
    });
    return store;
  } catch {
    return {};
  }
}

function loadStores(): Record<SiteProfileEdition, Store> {
  return { current: loadStore(STORAGE_KEY.current), next: loadStore(STORAGE_KEY.next) };
}

export function SiteProfileDProvider({ children }: { children: ReactNode }) {
  const edition = editionFromPath(useLocation().pathname);
  const [stores, setStores] = useState<Record<SiteProfileEdition, Store>>(loadStores);
  const [unlocked, setUnlocked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY.current, JSON.stringify(stores.current));
      localStorage.setItem(STORAGE_KEY.next, JSON.stringify(stores.next));
    } catch {
      // The in-memory profile still works for this visit.
    }
  }, [stores]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY.current && event.key !== STORAGE_KEY.next) return;
      setStores(loadStores());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo<SiteProfileDContextValue>(
    () => ({
      edition,
      profileFor: (siteId, which = edition) => stores[which][siteId] ?? createStoredSiteProfileD(),
      update: (siteId, recipe) =>
        setStores((existing) => {
          const bucket = existing[edition];
          const previous = bucket[siteId] ?? createStoredSiteProfileD();
          return { ...existing, [edition]: { ...bucket, [siteId]: { draft: recipe(previous.draft) } } };
        }),
      markPreviewed: (siteId) => {
        const key = `${edition}:${siteId}`;
        setUnlocked((current) => (current[key] ? current : { ...current, [key]: true }));
      },
      isShareUnlocked: (siteId) => Boolean(unlocked[`${edition}:${siteId}`]),
    }),
    [edition, stores, unlocked],
  );

  return <SiteProfileDContext.Provider value={value}>{children}</SiteProfileDContext.Provider>;
}

export function useSiteProfileD() {
  const value = useContext(SiteProfileDContext);
  if (!value) throw new Error('useSiteProfileD must be used inside SiteProfileDProvider');
  return value;
}

export function resetSiteProfilesD() {
  localStorage.removeItem(SITE_PROFILE_D_STORAGE_KEY);
  localStorage.removeItem(SITE_PROFILE_NEXT_STORAGE_KEY);
}
