import type { ReactNode } from 'react';
import { Star } from 'lucide-react';
import type { MediaItem } from '@/data/interests';
import { pickRecs, type RecsChoice } from '@/lib/pick-recs';

/** Everything, then favorites if there are any, then each year from the newest, with how many recs each has. The chosen one sits in a pill. */
export const RecsFilter = ({ label, items, value, onChange, aside }: {
  label: string;
  items: MediaItem[];
  value: RecsChoice;
  onChange: (choice: RecsChoice) => void;
  /** Shown at the other end of the line. */
  aside?: ReactNode;
}) => {
  const years = [...new Set(items.flatMap((item) => item.year ?? []))].sort((a, b) => b - a);
  const options: RecsChoice[] = ['all', ...(pickRecs(items, 'favs').length ? ['favs' as const] : []), ...years];

  return (
    <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
      <div role="group" aria-label={label} className="min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max gap-1">
          {options.map((option) => {
            const chosen = option === value;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={chosen}
                onClick={() => onChange(option)}
                className={`rounded-full px-2 py-1.5 text-sm tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-3.5 ${
                  chosen ? 'bg-muted text-foreground' : 'text-foreground/70 hover:text-foreground'
                }`}
              >
                {option === 'favs' && <Star aria-hidden className="mr-1 inline size-3.5 -translate-y-px fill-current" />}
                {option === 'all' ? 'All' : option === 'favs' ? 'Favs' : option}{' '}
                <span className="text-foreground/60">{pickRecs(items, option).length}</span>
              </button>
            );
          })}
        </div>
      </div>
      {aside}
    </div>
  );
};
