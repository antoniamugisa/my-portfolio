import type { ReactNode } from 'react';

export type YearChoice = number | 'all';

/** Everything, then each year from the newest, with how many items each has. The chosen one sits in a pill. */
export const YearFilter = ({ label, years, value, onChange, aside }: {
  label: string;
  /** The year of every item, repeats included. */
  years: number[];
  value: YearChoice;
  onChange: (year: YearChoice) => void;
  /** Shown at the other end of the line. */
  aside?: ReactNode;
}) => {
  const options: YearChoice[] = ['all', ...[...new Set(years)].sort((a, b) => b - a)];

  return (
    <div className="flex items-center justify-between gap-3 border-b border-border pb-2">
      <div role="group" aria-label={label} className="min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max gap-1">
          {options.map((year) => {
            const chosen = year === value;
            return (
              <button
                key={year}
                type="button"
                aria-pressed={chosen}
                onClick={() => onChange(year)}
                className={`rounded-full px-3.5 py-1.5 text-sm tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
                  chosen ? 'bg-muted text-foreground' : 'text-foreground/70 hover:text-foreground'
                }`}
              >
                {year === 'all' ? 'All' : year}{' '}
                <span className="text-foreground/60">{year === 'all' ? years.length : years.filter((y) => y === year).length}</span>
              </button>
            );
          })}
        </div>
      </div>
      {aside}
    </div>
  );
};
