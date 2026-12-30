import { useState } from 'react';
import { ListPage } from '@/components/ListPage';
import { ProfileLink } from '@/components/ProfileLink';
import { ScrollRow } from '@/components/ScrollRow';
import { OpenSpotify, SongsRow } from '@/components/SongsRow';
import { RecsFilter } from '@/components/RecsFilter';
import { useSongs } from '@/hooks/use-songs';
import { mediaItems, genreSections, type MediaItem } from '@/data/interests';
import { pickRecs, type RecsChoice } from '@/lib/pick-recs';

const highlightClass = 'inline-block rounded px-2.5 py-1 font-normal text-[15px] md:text-base';

/** Letterboxd's logo in its own colors: three dots, white where they overlap. */
const LetterboxdIcon = () => (
  <svg viewBox="0 7.5 24 9" aria-hidden className="h-[11px] w-[29px] shrink-0">
    <circle cx="4.45" cy="12" r="4.447" fill="#ff8000" />
    <circle cx="12" cy="12" r="4.447" fill="#00e054" />
    <circle cx="19.55" cy="12" r="4.447" fill="#40bcf4" />
    <path
      fill="#fff"
      d="M8.225 9.649a4.447 4.447 0 0 1 0 4.702a4.447 4.447 0 0 1 0-4.702zM15.775 9.649a4.447 4.447 0 0 1 0 4.702a4.447 4.447 0 0 1 0-4.702z"
    />
  </svg>
);

const OpenLetterboxd = () => (
  <ProfileLink href="https://letterboxd.com/antoniamugisa/" icon={<LetterboxdIcon />}>
    <span className="sr-only sm:not-sr-only">Open Letterboxd</span>
  </ProfileLink>
);

/** Where to find more of what I log, for the kinds that have somewhere. */
const profileLinks: Partial<Record<MediaItem['type'], JSX.Element>> = {
  film: <OpenLetterboxd />,
  music: <OpenSpotify compact />,
};

/** One kind of rec, with its own filter. */
const RecsRow = ({ type, label, highlight, priority }: (typeof genreSections)[number] & { priority: boolean }) => {
  const [choice, setChoice] = useState<RecsChoice>('all');
  const items = mediaItems.filter((item) => item.type === type);
  const shown = pickRecs(items, choice);

  return (
    <ScrollRow
      heading={<h2 className={`${highlightClass} ${highlight}`}>{label}</h2>}
      filter={
        <RecsFilter
          label={`Filter ${label}`}
          items={items}
          value={choice}
          onChange={setChoice}
          aside={profileLinks[type]}
        />
      }
      cardsKey={choice}
    >
      {shown.map((item, index) => (
        <MediaCard key={item.id} item={item} priority={priority && index < 4} />
      ))}
    </ScrollRow>
  );
};

const Interests = () => {
  const songs = useSongs('/interests');

  return (
    <ListPage wide intro="Things I've loved lately. It's a living list, so it keeps growing.">
      <div className="space-y-5 md:space-y-6">
        <SongsRow
          songs={songs}
          heading={<h2 className={`${highlightClass} bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200`}>Lately playing</h2>}
        />
        {genreSections.map((section, index) => (
          <RecsRow key={section.type} {...section} priority={index === 0} />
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
