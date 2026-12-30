import type { MediaItem } from '@/data/interests';

export type RecsChoice = number | 'all' | 'favs';

/** The recs a filter choice shows. Favorites come in ranked order. */
export const pickRecs = (items: MediaItem[], choice: RecsChoice) => {
  if (choice === 'all') return items;
  if (choice === 'favs') {
    return items.filter((item) => item.fav !== undefined).sort((a, b) => (a.fav ?? 0) - (b.fav ?? 0));
  }
  return items.filter((item) => item.year === choice);
};
