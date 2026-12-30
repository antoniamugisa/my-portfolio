import type { ReactNode } from 'react';

/** A link to one of my profiles, for the far end of a row's heading. */
const ProfileLink = ({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex shrink-0 items-center gap-2 text-sm text-foreground/70 transition-colors hover:text-foreground"
  >
    {icon}
    {children}
  </a>
);

const SPOTIFY_ICON =
  'M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z';

export const SpotifyIcon = () => (
  <svg viewBox="0 0 24 24" fill="#1ed760" aria-hidden className="h-[21px] w-[21px] shrink-0">
    <path d={SPOTIFY_ICON} />
  </svg>
);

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

/** Goodreads' app icon. */
const GoodreadsIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="h-[21px] w-[21px] shrink-0">
    <rect width="24" height="24" rx="5.5" fill="#ebe2d7" />
    <path
      transform="translate(3.6 3.6) scale(.7)"
      fill="#1e1915"
      d="M17.346.026c.422-.083.859.037 1.179.325.346.284.55.705.557 1.153-.023.457-.247.88-.612 1.156l-2.182 1.748a.601.601 0 0 0-.255.43.52.52 0 0 0 .11.424 5.886 5.886 0 0 1 .832 6.58c-1.394 2.79-4.503 3.99-7.501 2.927a.792.792 0 0 0-.499-.01c-.224.07-.303.18-.453.383l-.014.02-.941 1.254s-.792.985.457.935c3.027-.119 3.817-.119 5.439-.01 2.641.18 3.806 1.903 3.806 3.275 0 1.623-1.036 3.383-3.809 3.383a117.46 117.46 0 0 0-5.517-.03c-.31.005-.597.013-.835.02-.228.006-.41.011-.52.011-.712 0-1.648-.186-1.66-1.068-.008-.729.624-1.12 1.11-1.172.43-.045.815.007 1.24.064.252.034.518.07.815.088.185.011.366.025.552.038.53.038 1.102.08 1.926.087.427.005.759.01 1.025.015.695.012.941.016 1.28-.015 1.248-.112 1.832-.61 1.832-1.376 0-.805-.584-1.264-1.698-1.414-1.564-.213-2.33-.163-3.72-.074a87.66 87.66 0 0 1-1.669.095c-.608.029-2.449.026-2.682-1.492-.053-.416-.073-1.116.807-2.325l.75-1.003c.36-.49.582-.898.053-1.559 0 0-.39-.468-.52-.638-1.215-1.587-1.512-4.08-.448-6.114 1.577-3.011 5.4-4.26 8.37-2.581.253.143.438.203.655.163.201-.032.27-.167.363-.344.02-.04.042-.082.067-.126.004-.01.241-.465.535-1.028l.734-1.41a1.493 1.493 0 0 1 1.041-.785ZM9.193 13.243c1.854.903 3.912.208 5.254-2.47 1.352-2.699.827-5.11-1.041-6.023C10.918 3.537 8.81 5.831 8.017 7.41c-1.355 2.698-.717 4.886 1.147 5.818Z"
    />
  </svg>
);

const SubstackIcon = () => (
  <svg viewBox="0 0 24 24" fill="#ff6719" aria-hidden className="h-[18px] w-[18px] shrink-0">
    <path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z" />
  </svg>
);

/** Phones show just the logo when the link shares a line with a filter. */
const Label = ({ children }: { children: ReactNode }) => <span className="sr-only sm:not-sr-only">{children}</span>;

export const OpenSpotify = ({ compact = false }: { compact?: boolean }) => (
  <ProfileLink href="https://open.spotify.com/user/31m6liqic4kaca7pm4fot7c53juq" icon={<SpotifyIcon />}>
    {compact ? <Label>Open Spotify</Label> : 'Open Spotify'}
  </ProfileLink>
);

export const OpenLetterboxd = () => (
  <ProfileLink href="https://letterboxd.com/antoniamugisa/" icon={<LetterboxdIcon />}>
    <Label>Open Letterboxd</Label>
  </ProfileLink>
);

export const OpenGoodreads = () => (
  <ProfileLink href="https://www.goodreads.com/antoniamugisa" icon={<GoodreadsIcon />}>
    <Label>Open Goodreads</Label>
  </ProfileLink>
);

export const OpenSubstack = () => (
  <ProfileLink href="https://substack.com/@antoniamugisa" icon={<SubstackIcon />}>
    <Label>Open Substack</Label>
  </ProfileLink>
);
