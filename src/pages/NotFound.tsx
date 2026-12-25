import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { pageTitle } from '@/lib/pageMeta';

const NotFound = () => (
  <div className="bg-background pt-20 md:pt-24">
    <Helmet>
      <title>{pageTitle('Page not found')}</title>
    </Helmet>
    <div className="mx-auto w-full max-w-5xl px-6">
      <p className="pt-8 md:pt-12 text-[15px] md:text-base leading-relaxed text-foreground/70">
        There&apos;s no page here.{' '}
        <Link
          to="/"
          className="text-foreground underline underline-offset-2 decoration-foreground/40 hover:decoration-foreground"
        >
          Go home
        </Link>
      </p>
    </div>
  </div>
);

export default NotFound;
