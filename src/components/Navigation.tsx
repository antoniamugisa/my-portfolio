import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Briefcase, FolderOpen, BookOpen, Heart, Camera } from 'lucide-react';
import { Wings } from './Wings';
import { ThemeToggle } from '@/components/ui/theme-toggle';

const routePrefetchers: Record<string, () => Promise<unknown>> = {
  '/experience': () => import('../pages/Experience'),
  '/projects': () => import('../pages/Projects'),
  '/blog': () => import('../pages/Blog'),
  '/interests': () => import('../pages/Interests'),
  '/aot': () => import('../pages/BeyondTheWalls'),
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

const Navigation = () => {
  const location = useLocation();
  const hidden = useHiddenWhileScrollingDown();
  // Keyboard users tabbing into the nav always get it back.
  const hideClass = `transition-[transform,opacity] duration-300 motion-reduce:transition-none focus-within:translate-y-0 focus-within:opacity-100 ${
    hidden ? '-translate-y-24 opacity-0 pointer-events-none' : ''
  }`;

  const navItems = [
    { name: 'Experiences', shortName: 'Experiences', path: '/experience', icon: Briefcase },
    { name: 'Projects', shortName: 'Projects', path: '/projects', icon: FolderOpen },
    { name: 'Writings', shortName: 'Writings', path: '/blog', icon: BookOpen },
    { name: 'Recs', shortName: 'Recs', path: '/interests', icon: Heart },
    { name: 'Photos', shortName: 'Photos', path: '/photos', icon: Camera },
  ];

  const isAboutActive = location.pathname === '/';
  const isItemActive = (path: string) => location.pathname.startsWith(path);

  const linkClass = (active: boolean) =>
    `whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
      active
        ? 'bg-foreground text-background'
        : 'text-foreground/70 hover:text-foreground hover:bg-muted/60'
    }`;

  const iconClass = (active: boolean) =>
    `flex items-center justify-center rounded-full p-2 max-[355px]:p-1.5 transition-colors ${
      active
        ? 'bg-foreground text-background'
        : 'text-foreground/70 hover:text-foreground hover:bg-muted/60'
    }`;

  const wings = (
    <Link to="/aot" state={{ from: location.pathname }} aria-label="Beyond the Walls"
      title="Beyond the Walls" onMouseEnter={() => prefetchRoute('/aot')}
      onFocus={() => prefetchRoute('/aot')}
      className="rounded-full p-1.5 text-foreground/75 transition-colors hover:bg-muted hover:text-foreground">
      <Wings />
    </Link>
  );

  return (
    <>
      {/* Desktop centered pill navigation */}
      <nav className={`hidden md:flex fixed top-8 left-1/2 z-50 -translate-x-1/2 ${hideClass}`}>
        <div className="flex items-center gap-1 rounded-full border border-border/60 bg-background/80 px-2 py-1.5 shadow-sm backdrop-blur-md">
          <Link
            to="/"
            className={`${linkClass(isAboutActive)} font-bold tracking-tight`}
            aria-label="About"
          >
            AM
          </Link>

          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={linkClass(isItemActive(item.path))}
              onMouseEnter={() => prefetchRoute(item.path)}
              onFocus={() => prefetchRoute(item.path)}
            >
              {item.shortName}
            </Link>
          ))}

          {wings}
          <div className="ml-1 flex items-center border-l border-border/50 pl-1">
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Mobile centered pill navigation */}
      <nav className={`md:hidden fixed top-5 left-1/2 z-50 w-[calc(100%-1rem)] max-w-md -translate-x-1/2 pt-safe ${hideClass}`}>
        <div className="flex items-center justify-between gap-0.5 rounded-full border border-border/60 bg-background/80 px-1.5 py-1.5 shadow-sm backdrop-blur-md">
          <Link
            to="/"
            className={`${linkClass(isAboutActive)} px-2.5 py-1.5 text-xs font-bold tracking-tight`}
            aria-label="About"
          >
            AM
          </Link>

          {navItems.map((item) => {
            const IconComponent = item.icon;
            const active = isItemActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={iconClass(active)}
                aria-label={item.name}
                onTouchStart={() => prefetchRoute(item.path)}
                onFocus={() => prefetchRoute(item.path)}
              >
                <IconComponent size={16} strokeWidth={1.75} />
              </Link>
            );
          })}

          {wings}
          <div className="flex items-center border-l border-border/50 pl-0.5">
            <ThemeToggle />
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navigation;
