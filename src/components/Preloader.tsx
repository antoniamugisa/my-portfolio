const circle = { cx: 12, cy: 12, r: 10, strokeWidth: 2, fill: 'none' };

/** A ring filling up around my initials, while the page loads. */
const Preloader = () => (
  <div className="fixed inset-0 z-[100] bg-background flex items-center justify-center">
    <div className="relative w-24 h-24">
      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 24 24">
        <circle {...circle} stroke="hsl(var(--primary) / 0.2)" />
        <circle
          {...circle}
          stroke="hsl(var(--primary))"
          strokeDasharray="62.83"
          strokeDashoffset="62.83"
          strokeLinecap="round"
          className="animate-circular-progress"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-2xl font-bold text-primary">AM</span>
      </div>
    </div>
  </div>
);

export default Preloader;
