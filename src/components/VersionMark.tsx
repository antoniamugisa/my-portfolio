/**
 * Copyright and site version. Pinned bottom-right on wide screens. On narrower ones it sits at the end of the page,
 * so it never covers text while scrolling, and Photos leaves it out because that page is all canvas with no end.
 */
const VersionMark = ({ onPhotos }: { onPhotos: boolean }) => (
  <div
    className={`pointer-events-none absolute inset-x-0 bottom-4 text-center text-xs text-foreground/65 lg:fixed lg:inset-x-auto lg:bottom-5 lg:right-6 lg:z-40 ${
      onPhotos ? 'hidden lg:block' : ''
    }`}
  >
    © {new Date().getFullYear()} · v6
  </div>
);

export default VersionMark;
