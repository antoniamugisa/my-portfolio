export function Wings({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      {[false, true].map(right => (
        <g key={String(right)} transform={right ? 'translate(32 0) scale(-1 1)' : undefined}>
          <path d="M15 29 5 19V9l2 1v8l8 8z" opacity=".5"/>
          <path d="M1 2 15 9v6L5 8Q2 6 1 2Zm1 7 13 8v4l-9-7q-3-2-4-5Zm6 8 7 6v2z"/>
        </g>
      ))}
    </svg>
  );
}
