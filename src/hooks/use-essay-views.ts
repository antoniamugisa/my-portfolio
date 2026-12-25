import { useEffect, useState } from 'react';

/**
 * An essay's view count, adding this visit to it once per browser per day.
 * Null while loading or if the counter can't be reached, so the page can leave it out.
 */
export function useEssayViews(id: string | undefined): number | null {
  const [result, setResult] = useState<{ id: string; views: number } | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    const key = `essay-viewed:${id}`;
    const today = new Date().toDateString();

    let isNewView = false;
    try {
      isNewView = localStorage.getItem(key) !== today;
      if (isNewView) localStorage.setItem(key, today);
    } catch {
      // storage is blocked, so repeat visits can't be told apart; show the count without adding to it
    }

    fetch(`/api/views/${id}`, { method: isNewView ? 'POST' : 'GET' })
      .then((res) => {
        if (!res.ok) throw new Error(`views: ${res.status}`);
        return res.json();
      })
      .then(({ views }) => {
        if (!cancelled && typeof views === 'number') setResult({ id, views });
      })
      .catch(() => {
        // not counted, so let the next visit try again
        if (isNewView) {
          try {
            localStorage.removeItem(key);
          } catch {
            // storage is blocked; nothing to undo
          }
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return result && result.id === id ? result.views : null;
}
