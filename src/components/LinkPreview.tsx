import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink } from 'lucide-react';

const WIDTH = 320;
const HEIGHT = 160;
const EDGE = 20;

/** Under the link, or above it when there's no room, and never off the sides. */
function cardPosition(link: DOMRect): CSSProperties {
  const below = link.bottom + HEIGHT + EDGE <= window.innerHeight;
  return {
    top: below ? link.bottom + 10 : Math.max(EDGE, link.top - HEIGHT - 10),
    left: Math.max(EDGE, Math.min(link.left, window.innerWidth - WIDTH - EDGE)),
  };
}

/** The last part of the address as words, or the site's name when there isn't one. */
function describe(href: string) {
  const { hostname, pathname } = new URL(href);
  const site = hostname.replace(/^www\./, '');
  const page = decodeURIComponent(pathname.replace(/\/$/, '').split('/').pop() ?? '').replace(/[-_]/g, ' ').trim();
  return { site, title: page || site };
}

/** A link to another site that shows where it goes when hovered. */
const LinkPreview = ({ href, children }: { href: string; children: ReactNode }) => {
  const [position, setPosition] = useState<CSSProperties | null>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const timer = useRef<number>();
  const open = position !== null;
  const { site, title } = describe(href);

  const place = () => linkRef.current && setPosition(cardPosition(linkRef.current.getBoundingClientRect()));
  const show = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(place, 300);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setPosition(null);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    // Only moves an open card: a scroll arriving just after the mouse leaves mustn't bring it back.
    const follow = () =>
      setPosition((prev) => prev && linkRef.current && cardPosition(linkRef.current.getBoundingClientRect()));
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
    };
  }, [open]);

  return (
    <>
      <a
        ref={linkRef}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline underline-offset-2 hover:text-primary/80 transition-colors relative"
        onMouseEnter={show}
        onMouseLeave={hide}
      >
        {children}
      </a>

      {open &&
        createPortal(
          <div
            style={position}
            className="fixed z-[9999] w-80 bg-card border border-border rounded-lg shadow-xl overflow-hidden p-4"
            onMouseLeave={hide}
          >
            <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <ExternalLink className="w-3 h-3" />
              {site}
            </div>
            <h4 className="font-semibold text-sm mb-2 line-clamp-2">{title}</h4>
            <div className="text-xs text-muted-foreground line-clamp-2 break-all">{href}</div>
          </div>,
          document.body
        )}
    </>
  );
};

export default LinkPreview;
