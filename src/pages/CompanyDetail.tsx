import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { companies, type Photo } from '@/data/experience';
import { pageTitle } from '@/lib/pageMeta';
import { playSound } from '@/lib/sounds';

function CompanyPhoto({ photo, className, priority = false }: { photo: Photo; className: string; priority?: boolean }) {
  return (
    <figure className={className}>
      <img
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className="h-auto w-full rounded-lg"
      />
      {photo.caption && <figcaption className="mt-1.5 text-sm text-foreground/55">{photo.caption}</figcaption>}
    </figure>
  );
}

const CompanyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const company = companies.find((c) => c.id === id);
  if (!company) return <Navigate to="/experience" replace />;

  const [leadPhoto, ...morePhotos] = company.photos;

  return (
    <div className="bg-background pt-20 md:pt-[calc(var(--under-menu)+27px)]">
      <Helmet>
        <title>{pageTitle(company.name)}</title>
      </Helmet>
      <article className="mx-auto w-full max-w-3xl px-6 pt-8 md:pt-12 text-[15px] md:text-base leading-relaxed">
        <p className="text-sm text-muted-foreground">
          {company.years} · {company.location}
          <span className="hidden sm:inline"> · </span>
          <br className="sm:hidden" />
          <a
            href={company.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 whitespace-nowrap text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            {new URL(company.website).hostname.replace('www.', '')}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </p>
        <h1 className="mt-2 text-2xl font-normal leading-snug text-foreground md:text-3xl">{company.name}</h1>
        <p className="mt-3 text-foreground/70">{company.intro}</p>

        {leadPhoto && <CompanyPhoto photo={leadPhoto} className="mt-8" priority />}

        {company.roles.map((role) => (
          <section key={role.duration} className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className="font-normal text-foreground">{role.title}</h2>
              <p className="text-foreground/45">{role.duration}</p>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-4 text-foreground/70 marker:text-foreground/40">
              {role.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              {role.technologies.map((tech) => (
                <span key={tech} className="rounded-full bg-muted/60 px-2.5 py-0.5 text-xs text-foreground/55">
                  {tech}
                </span>
              ))}
            </div>
          </section>
        ))}

        {morePhotos.length > 0 && (
          <section className="mt-12">
            <h2 className="font-normal text-foreground">Photos</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {morePhotos.map((photo) => (
                <CompanyPhoto key={photo.src} photo={photo} className={photo.width > photo.height ? 'sm:col-span-2' : ''} />
              ))}
            </div>
          </section>
        )}

        {company.caseStudy && (
          <Link
            to={company.caseStudy.path}
            onClick={() => playSound('project')}
            className="mt-10 inline-flex items-center gap-1.5 text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            {company.caseStudy.label}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </article>
    </div>
  );
};

export default CompanyDetail;
