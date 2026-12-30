import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Camera } from 'lucide-react';

const GearLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="text-foreground underline underline-offset-4 decoration-foreground/30 transition-colors hover:decoration-foreground"
  >
    {children}
  </a>
);

/** The cameras and film behind the photos, in a small note that opens over the canvas. */
export const PhotoGear = () => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    // Capture, so starting a drag on the canvas closes the note too.
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="absolute bottom-6 left-6 z-40 md:bottom-8 md:left-10">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="photo-gear"
        className="flex h-12 items-center gap-2 rounded-full border border-border/60 bg-background/90 px-4 text-sm text-foreground shadow-lg backdrop-blur-sm transition hover:border-primary hover:bg-primary hover:text-primary-foreground"
      >
        <Camera className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        What I shoot on
      </button>
      {open && (
        <div
          id="photo-gear"
          className="absolute bottom-full left-0 mb-3 w-80 max-w-[calc(100vw-3rem)] space-y-3 rounded-xl border border-border/60 bg-background p-5 text-[15px] leading-relaxed text-foreground/75 shadow-lg animate-fade-in"
        >
          <p>
            I shoot on a{' '}
            <GearLink href="https://global.canon/en/c-museum/product/film151.html">Canon Sure Shot 76 Zoom</GearLink>, a{' '}
            <GearLink href="https://global.canon/en/c-museum/product/film112.html">Canon T70</GearLink> with a Canon 50mm
            lens, and a Vivitar PS:35.
          </p>
          <p>My film stocks are Kodak Gold 200, Kodak Portra 400 and Ilford HP5 Plus 400.</p>
        </div>
      )}
    </div>
  );
};
