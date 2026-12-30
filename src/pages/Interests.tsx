import { useState } from 'react';
import { ListPage } from '@/components/ListPage';
import { ScrollRow } from '@/components/ScrollRow';
import { SongsRow } from '@/components/SongsRow';
import { YearFilter, type YearChoice } from '@/components/YearFilter';
import { useSongs } from '@/hooks/use-songs';
import { mediaItems, genreSections, type MediaItem } from '@/data/interests';

const highlightClass = 'inline-block rounded px-2.5 py-1 font-normal text-[15px] md:text-base';

/** Everything, then each year from the newest. */
const yearOptions: { year: YearChoice; count: number }[] = [
  { year: 'all', count: mediaItems.length },
  ...[...new Set(mediaItems.map((item) => item.added))]
    .sort((a, b) => b - a)
    .map((year) => ({ year, count: mediaItems.filter((item) => item.added === year).length })),
];

const Interests = () => {
  const [year, setYear] = useState<YearChoice>('all');
  const shown = year === 'all' ? mediaItems : mediaItems.filter((item) => item.added === year);
  const sections = genreSections.filter(({ type }) => shown.some((item) => item.type === type));
  const songs = useSongs('/interests');

  return (
    <ListPage wide intro="Things I've loved lately. It's a living list, so it keeps growing.">
      <div className="space-y-5 md:space-y-6">
        <SongsRow
          songs={songs}
          heading={<h2 className={`${highlightClass} bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200`}>Lately playing</h2>}
        />
        <YearFilter options={yearOptions} value={year} onChange={setYear} />
        {sections.map(({ type, label, highlight }, sectionIndex) => (
          <ScrollRow key={`${type}-${year}`} heading={<h2 className={`${highlightClass} ${highlight}`}>{label}</h2>}>
            {shown
              .filter((item) => item.type === type)
              .map((item, itemIndex) => (
                <MediaCard key={item.id} item={item} priority={sectionIndex === 0 && itemIndex < 4} />
              ))}
          </ScrollRow>
        ))}
      </div>
    </ListPage>
  );
};

function MediaCard({ item, priority }: { item: MediaItem; priority: boolean }) {
  const square = item.type === 'music';
  const landscape = item.shape === 'landscape';
  const aspect = square
    ? 'aspect-square'
    : landscape
      ? 'aspect-[3/2]'
      : 'aspect-[2/3]';
  const width = landscape
    ? 'w-[200px] sm:w-[220px]'
    : 'w-[140px] sm:w-[156px]';

  const content = (
    <>
      <div className={`relative overflow-hidden rounded-xl bg-muted/50 transition-transform duration-300 ease-out md:group-hover:-translate-y-1 md:group-hover:scale-[1.02] ${aspect}`}>
        {item.image ? (
          <img
            src={item.image}
            alt=""
            className="h-full w-full object-cover"
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'low'}
            width={landscape ? 220 : 156}
            height={landscape ? 147 : square ? 156 : 234}
          />
        ) : (
          <div className="flex h-full w-full items-end p-3">
            <span className="line-clamp-4 text-[13px] leading-snug text-foreground/45">
              {item.title}
            </span>
          </div>
        )}
      </div>
      <div className="mt-2.5">
        <div className="line-clamp-2 font-normal leading-snug text-foreground group-hover:underline group-hover:underline-offset-2">
          {item.title}
        </div>
        {item.author ? (
          <div className="mt-0.5 line-clamp-1 text-[13px] md:text-sm text-foreground/65 font-normal">
            {item.author}
          </div>
        ) : null}
      </div>
    </>
  );

  if (item.url) {
    return (
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`group block shrink-0 snap-start ${width}`}
      >
        {content}
      </a>
    );
  }

  return <div className={`shrink-0 snap-start ${width}`}>{content}</div>;
}

export default Interests;
