/** Copyright and site version, pinned bottom-right. Narrow screens only get the version, which fits in the margin beside the text. */
const VersionMark = () => (
  <div className="pointer-events-none fixed bottom-4 right-1.5 z-40 text-xs text-foreground/65 md:bottom-5 md:right-6">
    <span className="hidden lg:inline">© {new Date().getFullYear()} · </span>v6
  </div>
);

export default VersionMark;
