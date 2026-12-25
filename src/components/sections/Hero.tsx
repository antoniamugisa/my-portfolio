import React from 'react';
import { Link } from 'react-router-dom';
import { SongList, SongsRow } from '@/components/SongsRow';
import { useSongs } from '@/hooks/use-songs';

const linkClass =
  'text-foreground underline underline-offset-4 decoration-foreground/30 transition-colors hover:decoration-foreground';

/** A company's logo, sized to sit in a line of text beside its name. */
const CompanyLogo = ({ src }: { src: string }) => (
  <img src={src} alt="" width={20} height={20} className="mr-1.5 inline-block h-5 w-5 rounded-[5px] border border-border align-[-0.25em]" />
);

/** A flag after a place name, as tall as the capital letters. An image, because Windows doesn't draw flag emoji. */
const Flag = ({ src }: { src: string }) => (
  <img src={src} alt="" width={18} height={12} className="ml-1.5 inline-block h-3 w-[18px] rounded-[2px] align-baseline" />
);

/** Each app's icon: a white mark, drawn on a 24 × 24 grid, over its brand colour. `inset` is the space around the mark. */
const socialIcons = {
  github: {
    color: '#181717',
    inset: 5,
    path: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
  linkedin: {
    color: '#0a66c2',
    inset: 1,
    path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z',
  },
  x: {
    color: '#000000',
    inset: 7,
    path: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  },
};

/** Rounded and outlined like the company logos, so black icons still show in dark mode. */
const SocialIcon = ({ color, inset, path }: { color: string; inset: number; path: string }) => (
  <svg
    viewBox={`${-inset} ${-inset} ${24 + inset * 2} ${24 + inset * 2}`}
    fill="#fff"
    aria-hidden
    className="h-4 w-4 shrink-0 rounded-[4px] border border-border sm:h-5 sm:w-5 sm:rounded-[5px]"
    style={{ backgroundColor: color }}
  >
    <path d={path} />
  </svg>
);

const contactLinks = [
  { label: 'Email', href: 'mailto:antoniamugisa@gmail.com' },
  { label: 'Resume', href: '/resume.pdf', download: 'Antonia_Mugisa_Resume.pdf' },
  { label: 'GitHub', href: 'https://github.com/antoniamugisa', icon: socialIcons.github },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/antoniamugisa/', icon: socialIcons.linkedin },
  { label: 'X (previously Twitter)', href: 'https://x.com/antwomanjjj', icon: socialIcons.x },
];

const Hero: React.FC = () => {
  const songs = useSongs('/');
  const songsHeading = 'font-normal text-foreground/60';

  return (
    <section id="home" className="relative bg-background pt-28 md:pt-[calc(var(--under-menu)+71px)]">
      <div
        className={`mx-auto w-full max-w-3xl px-6 text-[15px] md:text-base text-foreground/70 leading-relaxed ${
          songs.length > 0 ? 'lg:grid lg:max-w-[69rem] lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-x-10 xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-x-14' : ''
        }`}
      >
        <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/avatar.webp"
            alt="Antonia as a kid, arms up and yelling"
            width={32}
            height={32}
            className="h-8 w-8 rounded-md object-cover"
          />
          <div className="flex flex-wrap items-baseline gap-x-2.5">
            <h1 className="font-medium text-foreground">Antonia Mugisa</h1>
            <p className="text-foreground/60">
              Software engineer in{' '}
              <span className="whitespace-nowrap">
                Toronto
                <Flag src="/images/flags/canada.svg" />
              </span>
            </p>
          </div>
        </div>

        <div className="mt-8 md:mt-[38px] space-y-4">
          <p>
            You can always tell when someone cared about what they made. It&apos;s why I love film,
            where every frame is somebody&apos;s decision, and it&apos;s what I want people to feel when
            they use something I built.
          </p>
          <p>
            Right now I&apos;m at{' '}
            <span className="whitespace-nowrap">
              <CompanyLogo src="/images/experience/compass-visas-logo.webp" />
              <Link to="/projects/compass-visas" className={linkClass}>
                Compass Visas
              </Link>
            </span>
            , working on the app our team uses to run immigration cases. Clients upload their evidence,
            lawyers review the case, and AI reads through long petitions and points to the exact page
            behind everything it flags.
          </p>
          <p>
            Before that, I interned at{' '}
            <span className="whitespace-nowrap">
              <CompanyLogo src="/images/experience/avanade-logo.webp" />
              <Link to="/experience/avanade" className={linkClass}>
                Avanade
              </Link>
            </span>
            , where I built AI search for long documents like leases. You ask a question, it finds the
            passages that matter, and a language model writes the answer from them. I also automated
            how software gets deployed to Azure.
          </p>
        </div>

        <p className="mt-8 md:mt-[38px] text-foreground/60">When I&apos;m not working, I&apos;m usually:</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-foreground/40">
          <li>
            Shooting{' '}
            <Link to="/photos" className={linkClass}>
              film
            </Link>{' '}
            of my friends, old buildings and the occasional pizza
          </li>
          <li>
            Watching{' '}
            <Link to="/interests" className={linkClass}>
              anime
            </Link>{' '}
            like Jujutsu Kaisen
          </li>
          <li>
            <Link to="/blog" className={linkClass}>
              Writing
            </Link>{' '}
            down my thoughts on AI and how things change
          </li>
          <li>
            Making{' '}
            <Link to="/projects" className={linkClass}>
              side projects
            </Link>
            , like{' '}
            <Link to="/projects/bike-share-toronto" className={linkClass}>
              a map of 23 million Toronto bike rides
            </Link>{' '}
            and{' '}
            <Link to="/projects/anidojo" className={linkClass}>
              a Letterboxd for anime
            </Link>
          </li>
          <li>
            Visiting family in{' '}
            <span className="whitespace-nowrap">
              South Africa
              <Flag src="/images/flags/south-africa.svg" />
            </span>
          </li>
        </ul>

        <div className="mt-8 md:mt-[38px] flex flex-wrap gap-x-2.5 gap-y-2 sm:gap-x-5">
          {contactLinks.map(({ label, href, download, icon }) => (
            <a
              key={label}
              href={href}
              download={download}
              {...(href.startsWith('https:') && { target: '_blank', rel: 'noopener noreferrer' })}
              className="inline-flex items-center gap-1 py-1 sm:gap-1.5 text-foreground/70 transition-colors hover:text-foreground"
            >
              {icon && <SocialIcon {...icon} />}
              {label}
            </a>
          ))}
        </div>

        <SongsRow small songs={songs} heading={<h2 className={songsHeading}>What I&apos;m listening to:</h2>} className="mt-8 md:mt-[38px] lg:hidden" />
        </div>
        {/* where there's room, a playlist beside the text and exactly as tall, instead of the row under it */}
        {songs.length > 0 && (
          <div className="relative hidden lg:block">
            <SongList songs={songs} heading={<h2 className={songsHeading}>Listening to</h2>} className="absolute inset-0" />
          </div>
        )}
      </div>
    </section>
  );
};

export default Hero;
