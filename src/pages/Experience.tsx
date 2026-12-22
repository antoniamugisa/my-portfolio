import React from 'react';
import { Link } from 'react-router-dom';
import { companies } from '@/data/experience';
import { playSound } from '@/lib/sounds';

const Experience = () => {
  return (
    <div className="bg-background pt-20 md:pt-24 flex flex-col">
      <div className="mx-auto w-full max-w-5xl px-6 flex-grow">
        <section className="pt-8 md:pt-12 text-[15px] md:text-base leading-relaxed">
          <p className="mb-6 max-w-2xl text-foreground/70">Where I&apos;ve worked and what I did there.</p>
          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            {companies.map((company) => (
              <Link
                key={company.id}
                to={`/experience/${company.id}`}
                onClick={() => playSound('work')}
                className="group block"
              >
                <div className="h-64 md:h-72 overflow-hidden rounded-lg border border-border bg-muted/40">
                  <img
                    src={company.image}
                    alt=""
                    width={1280}
                    height={720}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-2 text-foreground/45">
                  {company.years} / {company.position}
                </p>
                <h2 className="mt-0.5 font-normal text-foreground">{company.name}</h2>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Experience;
