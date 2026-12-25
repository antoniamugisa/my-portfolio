import type { ReactNode } from 'react';
import { ScrollRow } from '@/components/ScrollRow';
import type { Song } from '@/hooks/use-songs';

// Spotify's rules: its icon at 21px or more and a link to it, whole covers with nothing on top, and corners of 4 or 8px.

const SPOTIFY_ICON =
  'M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z';

const OpenSpotify = () => (
  <a
    href="https://open.spotify.com/user/31m6liqic4kaca7pm4fot7c53juq"
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex shrink-0 items-center gap-2 text-sm text-foreground/70 transition-colors hover:text-foreground"
  >
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="h-[21px] w-[21px] text-foreground">
      <path d={SPOTIFY_ICON} />
    </svg>
    Open Spotify
  </a>
);

const PlayingBars = () => (
  <span aria-hidden className="flex h-2.5 shrink-0 items-end gap-0.5 text-foreground">
    {[0, 0.3, 0.15].map((delay) => (
      <span
        key={delay}
        className="h-full w-0.5 origin-bottom animate-equalizer rounded-full bg-current motion-reduce:animate-none"
        style={{ animationDelay: `-${delay}s` }}
      />
    ))}
  </span>
);

const SongCard = ({ song: { title, artist, image, url, playing }, small }: { song: Song; small?: boolean }) => (
  <a
    href={url}
    target="_blank"
    rel="noopener noreferrer"
    title={`${title}, ${artist}`}
    className={`group block shrink-0 snap-start ${small ? 'w-28' : 'w-[140px] sm:w-[156px]'}`}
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
        <PlayingBars />
        Playing now
      </div>
    )}
  </a>
);

/** What I'm playing right now, then what I played last, as cards that scroll sideways. Left out when there's nothing to show. */
export const SongsRow = ({ songs, heading, small, className }: { songs: Song[]; heading: ReactNode; small?: boolean; className?: string }) =>
  songs.length === 0 ? null : (
    <section aria-label="Songs" className={className}>
      <ScrollRow heading={heading} aside={<OpenSpotify />}>
        {songs.map((song) => (
          <SongCard key={song.id} song={song} small={small} />
        ))}
      </ScrollRow>
    </section>
  );

/** The same songs stacked like a playlist. It fills the height it's given with exactly eight songs, and scrolls to the rest. */
export const SongList = ({ songs, heading, className }: { songs: Song[]; heading: ReactNode; className?: string }) =>
  songs.length === 0 ? null : (
    <section aria-label="Songs" className={`flex flex-col ${className ?? ''}`}>
      <div className="flex h-8 shrink-0 items-center justify-between gap-4">
        {heading}
        <OpenSpotify />
      </div>
      <ul className="-mx-2 mt-[62px] min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-foreground/15 [&::-webkit-scrollbar]:w-1">
        {songs.map(({ id, title, artist, image, url, playing }) => (
          <li key={id} className="h-[12.5%] snap-start">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title={`${title}, ${artist}`}
              className="flex h-full items-center gap-3 rounded-lg px-2 transition-colors hover:bg-foreground/5"
            >
              <span className="h-12 w-12 shrink-0 overflow-hidden rounded bg-muted/50">
                {image && <img src={image} alt="" className="h-full w-full object-contain" loading="lazy" decoding="async" width={48} height={48} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-foreground">{title}</span>
                <span className="block truncate text-[13px] text-foreground/55">{artist}</span>
              </span>
              {playing && (
                <>
                  <PlayingBars />
                  <span className="sr-only">Playing now</span>
                </>
              )}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
