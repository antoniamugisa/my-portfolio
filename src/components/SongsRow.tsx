import type { ReactNode } from 'react';
import { OpenSpotify, SpotifyIcon } from '@/components/ProfileLinks';
import { ScrollRow } from '@/components/ScrollRow';
import type { Song } from '@/hooks/use-songs';

// Spotify's rules: its icon at 21px or more and a link to it, whole covers with nothing on top, and corners of 4 or 8px.

/** Move for a few seconds, then hold still so they don't distract from reading. */
const PlayingBars = () => (
  <span aria-hidden className="flex h-2.5 shrink-0 items-end gap-0.5 text-foreground">
    {[
      { delay: 0, rest: 0.6 },
      { delay: 0.3, rest: 1 },
      { delay: 0.15, rest: 0.45 },
    ].map(({ delay, rest }) => (
      <span
        key={delay}
        className="h-full w-0.5 origin-bottom animate-equalizer rounded-full bg-current motion-reduce:animate-none"
        style={{ animationDelay: `-${delay}s`, transform: `scaleY(${rest})` }}
      />
    ))}
  </span>
);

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
    <div className="mt-0.5 line-clamp-1 text-[13px] text-foreground/65 md:text-sm">{artist}</div>
    {playing && (
      <div className="mt-1.5 flex items-center gap-1.5 text-[13px] text-foreground md:text-sm">
        <PlayingBars />
        Playing now
      </div>
    )}
  </a>
);

/** Holds the row's space while the songs load, so the rows under it don't jump. */
const EmptyCard = () => (
  <div aria-hidden className="w-[140px] shrink-0 sm:w-[156px]">
    <div className="aspect-square rounded bg-muted/50 md:rounded-lg" />
    <div className="mt-2.5 leading-snug">&nbsp;</div>
    <div className="mt-0.5 text-[13px] md:text-sm">&nbsp;</div>
  </div>
);

/** What I'm playing right now, then what I played last, as cards that scroll sideways. Left out when there's nothing to show. */
export const SongsRow = ({ songs, heading }: { songs: Song[] | null; heading: ReactNode }) =>
  songs?.length === 0 ? null : (
    <section aria-label="Songs">
      <ScrollRow heading={heading} aside={<OpenSpotify />}>
        {songs
          ? songs.map((song) => <SongCard key={song.id} song={song} />)
          : Array.from({ length: 6 }, (_, i) => <EmptyCard key={i} />)}
      </ScrollRow>
    </section>
  );

/**
 * The song that's on, or the last one that was, as part of a sentence. The cover is sized like the company logos.
 * The \u2060 keeps the cover on the same line as the title.
 */
export const SongInText = ({ song: { title, artist, image, url, playing }, linkClass }: { song: Song; linkClass: string }) => (
  <>
    {image && (
      <img
        src={image}
        alt=""
        width={20}
        height={20}
        className="mr-1.5 inline-block h-5 w-5 rounded object-contain align-[-0.25em]"
      />
    )}
    {'\u2060'}
    <a href={url} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {title}
    </a>{' '}
    by {artist}
    <span className="ml-2 inline-flex items-center gap-1.5 align-[-0.3em]">
      <SpotifyIcon />
      {playing && (
        <>
          <PlayingBars />
          <span className="sr-only">Playing now</span>
        </>
      )}
    </span>
  </>
);
