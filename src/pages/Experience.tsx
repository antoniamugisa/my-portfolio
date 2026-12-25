import React from 'react';
import { Link } from 'react-router-dom';
import { companies } from '@/data/experience';
import { playSound } from '@/lib/sounds';

const Experience = () => (
  <div className="bg-background pt-20 md:pt-[calc(var(--under-menu)+27px)] flex flex-col">
    <div className="mx-auto w-full max-w-3xl px-6 flex-grow">
      <section className="pt-8 md:pt-12 text-[15px] md:text-base leading-relaxed">
        <p className="mb-8 text-foreground/70">Where I&apos;ve worked and what I did there.</p>
        <ul className="border-t border-border pt-4">
          {companies.map((company) => (
            <li key={company.id}>
              <Link
                to={`/experience/${company.id}`}
                onClick={() => playSound('work')}
                className="group -mx-3 flex items-start gap-4 rounded-xl px-3 py-5 outline-none transition-colors duration-200 hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring sm:gap-5"
              >
                <img
                  src={company.logo}
                  alt=""
                  width={48}
                  height={48}
                  className="mt-0.5 h-12 w-12 shrink-0 rounded-xl border border-border"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <h2 className="font-normal text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors group-hover:decoration-foreground">
                      {company.name}
                    </h2>
                    <p className="text-foreground/60">{company.position}</p>
                  </div>
                  <p className="mt-1 text-foreground/60">{company.intro}</p>
                  <p className="mt-1 text-sm text-foreground/60 sm:hidden">{company.years}</p>
                </div>
                <p className="hidden shrink-0 tabular-nums text-foreground/60 sm:block">{company.years}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  </div>
);

export default Experience;
