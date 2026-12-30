import type { ReactNode } from 'react';

/** A link to one of my profiles, for the far end of a row's heading. */
export const ProfileLink = ({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex shrink-0 items-center gap-2 text-sm text-foreground/70 transition-colors hover:text-foreground"
  >
    {icon}
    {children}
  </a>
);
