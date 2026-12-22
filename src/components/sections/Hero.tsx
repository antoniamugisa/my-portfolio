import React from 'react';
import { Link } from 'react-router-dom';

const linkClass =
  'text-foreground underline underline-offset-4 decoration-foreground/30 transition-colors hover:decoration-foreground';

const contactLinks = [
  { label: 'Email', href: 'mailto:antoniamugisa@gmail.com' },
  { label: 'Resume', href: '/resume.pdf', download: 'Antonia_Mugisa_Resume.pdf' },
  { label: 'GitHub', href: 'https://github.com/antoniamugisa' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/antoniamugisa/' },
  { label: 'X', href: 'https://x.com/antwomanjjj' },
];

const Hero: React.FC = () => {
  return (
    <section id="home" className="relative bg-background pt-28 md:pt-32">
      <div className="mx-auto w-full max-w-3xl px-6 text-[15px] md:text-base text-foreground/70 leading-relaxed">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/avatar.webp"
            alt="Antonia as a kid, arms up and yelling"
            width={32}
            height={32}
            className="h-8 w-8 rounded-md object-cover"
          />
          <h1 className="font-medium text-foreground">Antonia Mugisa</h1>
        </div>
        <p className="mt-1.5 text-foreground/60">Software engineer in Toronto</p>

        <div className="mt-8 space-y-4">
          <p>
            You can always tell when someone cared about what they made. It&apos;s why I love film,
            where every frame is somebody&apos;s decision, and it&apos;s what I want people to feel when
            they use something I built.
          </p>
          <p>
            Right now I&apos;m at{' '}
            <Link to="/projects/compass-visas" className={linkClass}>
              Compass Visas
            </Link>
            , building the software an immigration firm runs on. Clients upload their evidence,
            lawyers review the case, and AI reads through long petitions and points to the exact page
            behind everything it flags.
          </p>
          <p>
            Before that, I interned at{' '}
            <Link to="/experience/avanade" className={linkClass}>
              Avanade
            </Link>
            , where I built AI search for long documents like leases. You ask a question, it finds the
            passages that matter, and a language model writes the answer from them. I also automated
            how software gets deployed to Azure.
          </p>
        </div>

        <p className="mt-8 text-foreground/60">When I&apos;m not working, I&apos;m usually:</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-foreground/40">
          <li>
            Shooting{' '}
            <Link to="/photos" className={linkClass}>
              film
            </Link>{' '}
            of my friends, old buildings and the occasional pizza
          </li>
          <li>
            Watching{' '}
            <Link to="/interests" className={linkClass}>
              anime
            </Link>{' '}
            like Jujutsu Kaisen
          </li>
          <li>Playing God of War or The Last of Us</li>
          <li>
            Making{' '}
            <Link to="/projects" className={linkClass}>
              side projects
            </Link>
            , like a Letterboxd for anime
          </li>
          <li>Visiting family in South Africa</li>
        </ul>

        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
          {contactLinks.map(({ label, href, download }) => (
            <a
              key={label}
              href={href}
              download={download}
              {...(href.startsWith('https:') && { target: '_blank', rel: 'noopener noreferrer' })}
              className="py-1 text-foreground/70 transition-colors hover:text-foreground"
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
