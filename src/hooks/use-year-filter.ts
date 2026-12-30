import { useState } from 'react';

export type YearChoice = number | 'all';

/**
 * Narrows a list to one year. `yearsOf` gives the years an item belongs to, which can be several (a job, say).
 * Spread `filter` onto a YearFilter. Its options are everything, then each year from the newest.
 */
export function useYearFilter<T>(items: T[], yearsOf: (item: T) => number[]) {
  const [value, onChange] = useState<YearChoice>('all');
  const inYear = (year: YearChoice) => (year === 'all' ? items : items.filter((item) => yearsOf(item).includes(year)));
  const years = [...new Set(items.flatMap(yearsOf))].sort((a, b) => b - a);
  const options = (['all', ...years] as YearChoice[]).map((year) => ({ year, count: inYear(year).length }));

  return { shown: inYear(value), filter: { options, value, onChange } };
}
