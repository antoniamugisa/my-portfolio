import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export interface Song {
  id: string;
  title: string;
  artist: string;
  image?: string;
  url: string;
  playing: boolean;
}

const REFRESH_MS = 20_000;

/**
 * What I'm listening to, checked again every 20 seconds while Recs is on screen.
 * Recs stays mounted after you leave it (see PersistentPages), so this goes by the address.
 * Empty until it loads, or if there's nothing to show, so the page can leave the row out.
 */
export function useSongs(): Song[] {
  const [songs, setSongs] = useState<Song[]>([]);
  const onRecs = useLocation().pathname === '/interests';

  useEffect(() => {
    if (!onRecs) return;
    let cancelled = false;

    const refresh = () => {
      if (document.hidden) return;
      fetch('/api/songs')
        .then((res) => {
          if (!res.ok) throw new Error(`songs: ${res.status}`);
          return res.json();
        })
        .then((data) => {
          if (!cancelled && Array.isArray(data.songs)) setSongs(data.songs);
        })
        .catch(() => {
          // keep the songs already on screen, but don't claim one is still playing
          if (!cancelled) setSongs((shown) => shown.map((song) => ({ ...song, playing: false })));
        });
    };

    refresh();
    const timer = window.setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [onRecs]);

  return songs;
}
