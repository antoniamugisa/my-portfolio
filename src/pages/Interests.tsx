import { Fragment, type ReactNode } from 'react';
import { useSongs, type Song } from '@/hooks/use-songs';
import {
  mediaItems,
  genreSections,
  getSectionHighlight,
  type MediaItem,
} from '@/data/interests';

/** A coloured label over a row of cards that scrolls sideways. */
const Row = ({ label, highlight, aside, children }: {
  label: string;
  highlight: string;
  /** Shown at the other end of the label's line. */
  aside?: ReactNode;
  children: ReactNode;
}) => (
  <div className="min-w-0">
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 className={`inline-block rounded px-2.5 py-1 font-normal text-[15px] md:text-base ${highlight}`}>
        {label}
      </h2>
      {aside}
    </div>
    <div className="overflow-x-auto [mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)] pt-2 pb-2 scroll-smooth snap-x snap-proximity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max gap-3 pr-12 md:gap-4">{children}</div>
    </div>
  </div>
);

const SPOTIFY_ICON =
  'M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z';

/** Spotify's rules: its icon at 21px or more and a link to it, whole covers with nothing on top, and corners of 4 or 8px. */
const SongCard = ({ song: { title, artist, image, url, playing } }: { song: Song }) => (
  <a
    href={url}
    target="_blank"
    rel="noopener noreferrer"
    title={`${title}, ${artist}`}
    className="group block w-[140px] shrink-0 snap-start sm:w-[156px]"
  >
    <div className="aspect-square overflow-hidden rounded bg-muted/50 md:rounded-lg">
      {image && <img src={image} alt="" className="h-full w-full object-contain" loading="lazy" decoding="async" width={156} height={156} />}
    </div>
    <div className="mt-2.5 line-clamp-2 leading-snug text-foreground group-hover:underline group-hover:underline-offset-2">
      {title}
    </div>
    <div className="mt-0.5 line-clamp-1 text-[13px] text-foreground/55 md:text-sm">{artist}</div>
    {playing && (
      <div className="mt-1.5 flex items-center gap-1.5 text-[13px] text-foreground md:text-sm">
        <span aria-hidden className="flex h-2.5 items-end gap-0.5">
          {[0, 0.3, 0.15].map((delay) => (
            <span
              key={delay}
              className="h-full w-0.5 origin-bottom animate-equalizer rounded-full bg-current motion-reduce:animate-none"
              style={{ animationDelay: `-${delay}s` }}
            />
          ))}
        </span>
        Playing now
      </div>
    )}
  </a>
);

/** What I'm playing right now, then what I played last. Left out when there's nothing to show. */
const SongsRow = () => {
  const songs = useSongs();
  if (songs.length === 0) return null;
  return (
    <Row
      label="Songs"
      highlight="bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200"
      aside={
        <a
          href="https://open.spotify.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-foreground/70 transition-colors hover:text-foreground"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="h-[21px] w-[21px] text-foreground">
            <path d={SPOTIFY_ICON} />
          </svg>
          Open Spotify
        </a>
      }
    >
      {songs.map((song) => (
        <SongCard key={song.id} song={song} />
      ))}
    </Row>
  );
};

const Interests = () => {
  const visibleSections = genreSections.filter((section) =>
    mediaItems.some((item) =>
      (section.types as readonly MediaItem['type'][]).includes(item.type)
    )
  );

  return (
    <div className="overflow-x-hidden bg-background pt-20 md:pt-24 flex flex-col">
      <div className="mx-auto w-full max-w-5xl px-6 flex-grow">
        <section className="pt-8 md:pt-12 text-[15px] md:text-base leading-relaxed">
          <p className="mb-8 max-w-2xl text-foreground/70">
            Things I&apos;ve loved lately. It&apos;s a living list, so it keeps growing.
          </p>

          <div className="space-y-5 md:space-y-6">
            {visibleSections.map((section, sectionIndex) => {
              const items = mediaItems.filter((item) =>
                (section.types as readonly MediaItem['type'][]).includes(item.type)
              );
              return (
                <Fragment key={section.id}>
                  {section.id === 'music' && <SongsRow />}
                  <Row label={section.label} highlight={getSectionHighlight(section.id)}>
                    {items.map((item, itemIndex) => (
                      <MediaCard
                        key={item.id}
                        item={item}
                        square={section.id === 'music'}
                        landscape={item.shape === 'landscape'}
                        priority={sectionIndex === 0 && itemIndex < 4}
                      />
                    ))}
                  </Row>
                </Fragment>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

function MediaCard({
  item,
  square,
  landscape,
  priority,
}: {
  item: MediaItem;
  square?: boolean;
  landscape?: boolean;
  priority?: boolean;
}) {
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
          <div className="mt-0.5 line-clamp-1 text-[13px] md:text-sm text-foreground/55 font-normal">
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
