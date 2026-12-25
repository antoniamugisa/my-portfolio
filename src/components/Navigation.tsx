import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { playSound } from '@/lib/sounds';

const routePrefetchers: Record<string, () => Promise<unknown>> = {
  '/experience': () => import('../pages/Experience'),
  '/projects': () => import('../pages/Projects'),
  '/blog': () => import('../pages/Blog'),
  '/interests': () => import('../pages/Interests'),
  '/photos': () => import('../pages/Photos'),
};

const prefetchRoute = (path: string) => {
  routePrefetchers[path]?.();
};

/** Below this, the pill always shows; past it, it slides away while scrolling down. */
const SHOW_NEAR_TOP_PX = 160;
/** Ignore tiny scroll jitters (trackpads, rubber-banding). */
const SCROLL_DELTA_PX = 6;

/** True while the reader is scrolling down a page, so the pill doesn't sit on top of the text. */
function useHiddenWhileScrollingDown(): boolean {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      if (y < SHOW_NEAR_TOP_PX) setHidden(false);
      else if (y > lastY + SCROLL_DELTA_PX) setHidden(true);
      else if (y < lastY - SCROLL_DELTA_PX) setHidden(false);
      else return;
      lastY = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return hidden;
}

/*
 * Menu measurements. Items are fully round and 32px tall (28px on phones, so short labels still look like pills),
 * inside a bar with 6px of padding, so the bar's curve runs parallel to theirs. On desktop they also sit 6px apart.
 * The keyboard focus outline reaches 3px out, half that gap, so it never touches a neighbour.
 * On phones each label's tap area extends to the full height of the bar.
 */
const focusClass = 'outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring';

/** The home link: Antonia's photo, ringed while the home page is open. The ring is drawn inside its size, so nothing shifts. */
const HomePhoto = ({ active, className }: { active: boolean; className: string }) => (
  <img
    src="/images/avatar.webp"
    alt=""
    width={32}
    height={32}
    className={`max-w-none rounded-full border-2 object-cover p-px transition-colors ${className} ${
      active ? 'border-foreground' : 'border-transparent hover:border-foreground/25'
    }`}
  />
);

const Navigation = () => {
  const location = useLocation();
  const hidden = useHiddenWhileScrollingDown();
  // Keyboard users tabbing into the nav always get it back.
  const hideClass = `transition-[transform,opacity] duration-300 motion-reduce:transition-none focus-within:translate-y-0 focus-within:opacity-100 ${
    hidden ? '-translate-y-24 opacity-0 pointer-events-none' : ''
  }`;

  const navItems = [
    { name: 'Projects', path: '/projects' },
    { name: 'Experiences', shortName: 'Work', path: '/experience' },
    { name: 'Writings', path: '/blog' },
    { name: 'Recs', path: '/interests' },
    { name: 'Photos', path: '/photos' },
  ];

  const isHomeActive = location.pathname === '/';
  const isItemActive = (path: string) => location.pathname.startsWith(path);

  const activeClass = (active: boolean) =>
    active
      ? 'bg-foreground text-background'
      : 'text-foreground/70 hover:text-foreground hover:bg-muted/60';

  const linkClass = (active: boolean) =>
    `flex h-8 items-center whitespace-nowrap rounded-full px-3 text-sm font-medium transition-colors ${focusClass} ${activeClass(active)}`;

  // Sized so the photo, five labels and the theme toggle fit across a 320px screen.
  const mobileLinkClass = (active: boolean) =>
    `relative flex h-7 items-center whitespace-nowrap rounded-full px-1 text-[11px] before:absolute before:inset-x-0 before:-inset-y-1.5 font-medium tracking-tight transition-colors min-[375px]:px-1.5 min-[375px]:text-xs ${focusClass} ${activeClass(active)}`;

  return (
    <>
      {/* Desktop centered pill navigation */}
      <nav className={`hidden md:flex fixed top-8 left-1/2 z-50 -translate-x-1/2 ${hideClass}`}>
        <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-background/80 p-1.5 shadow-sm backdrop-blur-md">
          <Link
            to="/"
            onClick={() => playSound('menu')}
            className={`mr-1 shrink-0 rounded-full ${focusClass}`}
            aria-label="Home"
          >
            <HomePhoto active={isHomeActive} className="h-8 w-8" />
          </Link>

          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => playSound('menu')}
              className={linkClass(isItemActive(item.path))}
              onMouseEnter={() => prefetchRoute(item.path)}
              onFocus={() => prefetchRoute(item.path)}
            >
              {item.name}
            </Link>
          ))}

          <span className="h-4 w-px bg-border" aria-hidden />
          <ThemeToggle className={`h-8 w-8 ${focusClass}`} />
        </div>
      </nav>

      {/* Mobile centered pill navigation */}
      <nav className={`md:hidden fixed top-5 left-1/2 z-50 w-[calc(100%-2.5rem)] max-w-md -translate-x-1/2 pt-safe ${hideClass}`}>
        <div className="flex items-center justify-between rounded-full border border-border/60 bg-background/80 p-1.5 shadow-sm backdrop-blur-md">
          <Link
            to="/"
            onClick={() => playSound('menu')}
            className={`shrink-0 rounded-full ${focusClass}`}
            aria-label="Home"
          >
            <HomePhoto active={isHomeActive} className="h-6 w-6 min-[375px]:h-7 min-[375px]:w-7" />
          </Link>

          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => playSound('menu')}
              className={mobileLinkClass(isItemActive(item.path))}
              onTouchStart={() => prefetchRoute(item.path)}
              onFocus={() => prefetchRoute(item.path)}
            >
              {item.shortName ?? item.name}
            </Link>
          ))}

          <span className="h-4 w-px bg-border" aria-hidden />
          <ThemeToggle className={`h-7 w-7 ${focusClass}`} />
        </div>
      </nav>
    </>
  );
};

export default Navigation;
