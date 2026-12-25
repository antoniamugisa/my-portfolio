import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { playSound } from '@/lib/sounds';

/** `load` fetches the page as soon as someone reaches for its link. */
const navItems = [
  { name: 'Projects', path: '/projects', load: () => import('../pages/Projects') },
  { name: 'Experiences', phoneName: 'Work', path: '/experience', load: () => import('../pages/Experience') },
  { name: 'Writings', path: '/blog', load: () => import('../pages/Blog') },
  { name: 'Recs', path: '/interests', load: () => import('../pages/Interests') },
  { name: 'Photos', path: '/photos', load: () => import('../pages/Photos') },
];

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

const sizes = {
  desktop: {
    nav: 'hidden md:flex top-8',
    bar: 'gap-1.5',
    home: 'mr-1',
    photo: 'h-8 w-8',
    link: 'h-8 px-3 text-sm',
    toggle: 'h-8 w-8',
  },
  // Sized so the photo, five labels and the theme toggle fit across a 320px screen.
  phone: {
    nav: 'md:hidden top-5 w-[calc(100%-2.5rem)] max-w-md',
    bar: 'justify-between',
    home: '',
    photo: 'h-6 w-6 min-[375px]:h-7 min-[375px]:w-7',
    link: 'relative h-7 px-1 text-[11px] tracking-tight before:absolute before:inset-x-0 before:-inset-y-1.5 min-[375px]:px-1.5 min-[375px]:text-xs',
    toggle: 'h-7 w-7',
  },
};

const Navigation = () => {
  const { pathname } = useLocation();
  const hidden = useHiddenWhileScrollingDown();
  // Keyboard users tabbing into the nav always get it back.
  const hideClass = `transition-[transform,opacity] duration-300 motion-reduce:transition-none focus-within:translate-y-0 focus-within:opacity-100 ${
    hidden ? '-translate-y-24 opacity-0 pointer-events-none' : ''
  }`;

  return (['desktop', 'phone'] as const).map((device) => {
    const size = sizes[device];
    return (
      <nav key={device} className={`fixed left-1/2 z-50 -translate-x-1/2 ${size.nav} ${hideClass}`}>
        <div className={`flex w-full items-center rounded-full border border-border/60 bg-background/80 p-1.5 shadow-sm backdrop-blur-md ${size.bar}`}>
          <Link
            to="/"
            onClick={() => playSound('menu')}
            className={`shrink-0 rounded-full ${size.home} ${focusClass}`}
            aria-label="Home"
          >
            {/* ringed while the home page is open; the ring is drawn inside the photo's size, so nothing shifts */}
            <img
              src="/images/avatar.webp"
              alt=""
              width={32}
              height={32}
              className={`max-w-none rounded-full border-2 object-cover p-px transition-colors ${size.photo} ${
                pathname === '/' ? 'border-foreground' : 'border-transparent hover:border-foreground/25'
              }`}
            />
          </Link>

          {navItems.map(({ name, phoneName, path, load }) => (
            <Link
              key={path}
              to={path}
              onClick={() => playSound('menu')}
              onMouseEnter={load}
              onTouchStart={load}
              onFocus={load}
              className={`flex items-center whitespace-nowrap rounded-full font-medium transition-colors ${size.link} ${focusClass} ${
                pathname.startsWith(path)
                  ? 'bg-foreground text-background'
                  : 'text-foreground/70 hover:text-foreground hover:bg-muted/60'
              }`}
            >
              {device === 'phone' && phoneName ? phoneName : name}
            </Link>
          ))}

          <span className="h-4 w-px bg-border" aria-hidden />
          <ThemeToggle className={`${size.toggle} ${focusClass}`} />
        </div>
      </nav>
    );
  });
};

export default Navigation;
