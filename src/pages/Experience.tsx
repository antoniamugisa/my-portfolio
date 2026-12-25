import { Link } from 'react-router-dom';
import { ListPage } from '@/components/ListPage';
import { companies } from '@/data/experience';
import { playSound } from '@/lib/sounds';

const Experience = () => (
  <ListPage intro="Where I've worked and what I did there.">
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
                <p className="text-foreground/65">{company.position}</p>
              </div>
              <p className="mt-1 text-foreground/65">{company.intro}</p>
              <p className="mt-1 text-sm text-foreground/65 sm:hidden">{company.years}</p>
            </div>
            <p className="hidden shrink-0 tabular-nums text-foreground/65 sm:block">{company.years}</p>
          </Link>
        </li>
      ))}
    </ul>
  </ListPage>
);

export default Experience;
