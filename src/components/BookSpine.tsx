import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { MediaItem } from '@/data/interests';

const TURN = 'duration-500 ease-out motion-reduce:transition-none';

/**
 * A book standing spine out that turns to its cover on hover or keyboard focus.
 * Touch has no hover, so there the first tap turns the book and the next one follows the link.
 */
export const BookSpine = ({ title, author, url, image, spine }: Pick<MediaItem, 'title' | 'author' | 'url'> & {
  image: string;
  spine: NonNullable<MediaItem['spine']>;
}) => {
  const [turned, setTurned] = useState(false);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const touchRef = useRef(false);

  // On touch, tapping anywhere else puts the book back.
  useEffect(() => {
    if (!turned) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!linkRef.current?.contains(e.target as Node)) setTurned(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [turned]);

  return (
    <a
      ref={linkRef}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={author ? `${title} by ${author}` : title}
      onPointerEnter={(e) => e.pointerType !== 'touch' && setTurned(true)}
      onPointerLeave={(e) => e.pointerType !== 'touch' && setTurned(false)}
      onPointerDown={(e) => { touchRef.current = e.pointerType === 'touch'; }}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && setTurned(true)}
      onBlur={() => setTurned(false)}
      onClick={(e) => {
        if (touchRef.current && !turned) {
          e.preventDefault();
          setTurned(true);
        }
        touchRef.current = false;
      }}
      style={{ '--spine': `${spine.width}px` } as CSSProperties}
      className={`block h-[210px] shrink-0 snap-start transition-[width] [perspective:900px] sm:h-[234px] ${TURN} ${
        turned ? 'w-[140px] sm:w-[156px]' : 'w-[var(--spine)]'
      }`}
    >
      {/* Turns around the edge the spine and cover share. */}
      <span
        className={`relative block h-full w-[var(--spine)] origin-right transition-transform [transform-style:preserve-3d] ${TURN} ${
          turned ? '[transform:translateX(-100%)_rotateY(-90deg)]' : ''
        }`}
      >
        <span
          className="absolute inset-0 flex items-center justify-between gap-2 overflow-hidden rounded-[3px] py-3.5 [backface-visibility:hidden] [writing-mode:vertical-rl]"
          style={{
            color: spine.color,
            backgroundColor: spine.background,
            backgroundImage: 'linear-gradient(to right, rgb(0 0 0 / 0.18), transparent 18%, transparent 82%, rgb(0 0 0 / 0.18))',
          }}
        >
          <span className="whitespace-nowrap text-[15px] font-medium leading-none">{title}</span>
          <span className="whitespace-nowrap text-[11px] leading-none opacity-90">{author?.split(' ').pop()}</span>
        </span>
        <img
          src={image}
          alt=""
          width={156}
          height={234}
          loading="lazy"
          decoding="async"
          className="absolute left-full top-0 h-full w-[140px] max-w-none origin-left rounded-[3px] object-cover [backface-visibility:hidden] [transform:rotateY(90deg)] sm:w-[156px]"
        />
      </span>
    </a>
  );
};
