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

/** The home link: Antonia's photo, ringed while the home page is open. */
const HomePhoto = ({ active, className }: { active: boolean; className: string }) => (
  <img
    src="/images/avatar.webp"
    alt=""
    width={28}
    height={28}
    className={`max-w-none rounded-full object-cover ring-offset-2 ring-offset-background transition-shadow ${className} ${
      active ? 'ring-2 ring-foreground' : 'hover:ring-2 hover:ring-foreground/30'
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
    `whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${activeClass(active)}`;

  // Sized so the photo, five labels and the theme toggle fit across a 320px screen.
  const mobileLinkClass = (active: boolean) =>
    `flex h-8 items-center whitespace-nowrap rounded-full px-1 text-[11px] font-medium tracking-tight transition-colors min-[375px]:px-1.5 min-[375px]:text-xs ${activeClass(active)}`;

  return (
    <>
      {/* Desktop centered pill navigation */}
      <nav className={`hidden md:flex fixed top-8 left-1/2 z-50 -translate-x-1/2 ${hideClass}`}>
        <div className="flex items-center gap-1 rounded-full border border-border/60 bg-background/80 px-2 py-1.5 shadow-sm backdrop-blur-md">
          <Link
            to="/"
            onClick={() => playSound('menu')}
            className="mx-1 shrink-0 rounded-full"
            aria-label="Home"
          >
            <HomePhoto active={isHomeActive} className="h-7 w-7" />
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

          <div className="ml-1 flex items-center border-l border-border/50 pl-1">
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Mobile centered pill navigation */}
      <nav className={`md:hidden fixed top-5 left-1/2 z-50 w-[calc(100%-2.5rem)] max-w-md -translate-x-1/2 pt-safe ${hideClass}`}>
        <div className="flex items-center justify-between rounded-full border border-border/60 bg-background/80 px-1 py-1 shadow-sm backdrop-blur-md">
          <Link
            to="/"
            onClick={() => playSound('menu')}
            className="mx-0.5 shrink-0 rounded-full min-[375px]:mx-1"
            aria-label="Home"
          >
            <HomePhoto active={isHomeActive} className="h-5 w-5 min-[375px]:h-6 min-[375px]:w-6" />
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

          <div className="flex items-center border-l border-border/50 pl-0.5">
            <ThemeToggle />
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navigation;
