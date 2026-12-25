import type { ReactNode } from 'react';

/** The shell every menu page with a list shares: one line of intro, then the list. */
export const ListPage = ({ intro, introGap = 'mb-8', wide = false, children }: {
  intro: string;
  introGap?: string;
  wide?: boolean;
  children: ReactNode;
}) => (
  <div className="overflow-x-clip bg-background pt-20 md:pt-[calc(var(--under-menu)+27px)]">
    <section className={`mx-auto w-full px-6 ${wide ? 'max-w-5xl' : 'max-w-3xl'}`}>
      <div className="pt-8 text-[15px] leading-relaxed md:pt-12 md:text-base">
        <p className={`${introGap} max-w-2xl text-foreground/70`}>{intro}</p>
        {children}
      </div>
    </section>
  </div>
);
