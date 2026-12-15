import { useEffect, useState, type RefObject } from 'react';

/** Collapses a sticky cover while the page scrolls down, and opens it again on the way up. */
export function useCompactCover(rootRef: RefObject<HTMLElement | null>) {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const scroller = rootRef.current?.closest('main');
    if (!(scroller instanceof HTMLElement)) return;
    scroller.style.overflowAnchor = 'none';
    let last = scroller.scrollTop;
    const onScroll = () => {
      const y = scroller.scrollTop;
      const delta = y - last;
      last = y;
      setCompact((current) => {
        if (y < 24) return false;
        if (delta > 6) return true;
        if (delta < -6) return false;
        return current;
      });
    };
    const onBeforePrint = () => setCompact(false);
    const onAfterPrint = () => {
      if (scroller.scrollTop >= 24) setCompact(true);
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
      scroller.style.overflowAnchor = '';
    };
  }, [rootRef]);

  return compact;
}
