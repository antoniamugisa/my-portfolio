import type { ReactNode } from 'react';

/** A heading over a row of cards that scrolls sideways. */
export const ScrollRow = ({ heading, aside, filter, cardsKey, children }: {
  heading: ReactNode;
  /** Shown at the other end of the heading's line. */
  aside?: ReactNode;
  /** Shown between the heading and the cards. */
  filter?: ReactNode;
  /** Change it to start the cards again from the left. */
  cardsKey?: string | number;
  children: ReactNode;
}) => (
  <div className="min-w-0">
    <div className="mb-4 flex items-center justify-between gap-4">
      {heading}
      {aside}
    </div>
    {filter && <div className="mb-3">{filter}</div>}
    <div key={cardsKey} className="overflow-x-auto [mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)] pt-2 pb-2 scroll-smooth snap-x snap-proximity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max gap-3 pr-12 md:gap-4">{children}</div>
    </div>
  </div>
);
