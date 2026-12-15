import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  createStoredSiteProfileD,
  hydrateSiteProfileD,
  SITE_PROFILE_D_STORAGE_KEY,
  type SiteProfileD,
  type StoredSiteProfileD,
} from './prototype/siteProfileD';

type Store = Record<string, StoredSiteProfileD>;

type SiteProfileDContextValue = {
  profileFor: (siteId: string) => StoredSiteProfileD;
  update: (siteId: string, recipe: (draft: SiteProfileD) => SiteProfileD) => void;
  /** In-memory only. A refresh or Reset Database clears it. */
  markPreviewed: (siteId: string) => void;
  isShareUnlocked: (siteId: string) => boolean;
};

const SiteProfileDContext = createContext<SiteProfileDContextValue | null>(null);

function loadStore(): Store {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(SITE_PROFILE_D_STORAGE_KEY);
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

export function SiteProfileDProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>(loadStore);
  const [unlocked, setUnlocked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem(SITE_PROFILE_D_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // The in-memory profile still works for this visit.
    }
  }, [store]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== SITE_PROFILE_D_STORAGE_KEY) return;
      setStore(loadStore());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo<SiteProfileDContextValue>(
    () => ({
      profileFor: (siteId) => store[siteId] ?? createStoredSiteProfileD(),
      update: (siteId, recipe) =>
        setStore((existing) => {
          const previous = existing[siteId] ?? createStoredSiteProfileD();
          return { ...existing, [siteId]: { draft: recipe(previous.draft) } };
        }),
      markPreviewed: (siteId) => setUnlocked((current) => (current[siteId] ? current : { ...current, [siteId]: true })),
      isShareUnlocked: (siteId) => Boolean(unlocked[siteId]),
    }),
    [store, unlocked],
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
}
