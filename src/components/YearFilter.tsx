import type { YearChoice } from '@/hooks/use-year-filter';

/** Years in a row, each with how many items it has, over a thin line. The chosen one sits in a pill. */
export const YearFilter = ({ options, value, onChange }: {
  options: { year: YearChoice; count: number }[];
  value: YearChoice;
  onChange: (year: YearChoice) => void;
}) => (
  <div role="group" aria-label="Filter by year" className="overflow-x-auto border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    <div className="flex w-max gap-1 pb-2">
      {options.map(({ year, count }) => {
        const chosen = year === value;
        return (
          <button
            key={year}
            type="button"
            aria-pressed={chosen}
            onClick={() => onChange(year)}
            className={`rounded-full px-4 py-2 tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
              chosen ? 'bg-muted text-foreground' : 'text-foreground/70 hover:text-foreground'
            }`}
          >
            {year === 'all' ? 'All' : year} <span className="text-foreground/60">{count}</span>
          </button>
        );
      })}
    </div>
  </div>
);
