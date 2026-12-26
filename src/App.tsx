import { useState, useEffect, useRef, lazy, Suspense, type CSSProperties } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import ReactGA from 'react-ga4';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { HOME_TITLE, listPages } from '@/lib/pageMeta';
import Navigation from './components/Navigation';
import VersionMark from './components/VersionMark';
import Preloader from './components/Preloader';
import Hero from './components/sections/Hero';
import NotFound from './pages/NotFound';

const BlogPost = lazy(() => import('./pages/BlogPost'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const CompanyDetail = lazy(() => import('./pages/CompanyDetail'));

/** Menu pages. Each stays mounted after its first visit, so its images stay warm. */
const menuPages = {
  '/': Hero,
  '/experience': lazy(() => import('./pages/Experience')),
  '/projects': lazy(() => import('./pages/Projects')),
  '/blog': lazy(() => import('./pages/Blog')),
  '/interests': lazy(() => import('./pages/Interests')),
  '/photos': lazy(() => import('./pages/Photos')),
};

/** Only the real site is measured, so local runs and deploy previews don't count as visits. */
const isLiveSite = /^(www\.)?antoniamugisa\.com$/.test(window.location.hostname);

// Analytics below sends every page view, so the automatic one is off; otherwise the first page counts twice.
if (isLiveSite) ReactGA.initialize('G-X9J979V7LF', { gtagOptions: { send_page_view: false } });

const Analytics = () => {
  const location = useLocation();

  useEffect(() => {
    if (isLiveSite) ReactGA.send({ hitType: 'pageview', page: location.pathname });
  }, [location]);

  return null;
};

/** Photos hides without display:none, which would drop its decoded images. */
const menuPageStyle = (path: string, active: boolean): CSSProperties | undefined => {
  if (path !== '/photos') return active ? undefined : { display: 'none' };
  return active
    ? { flex: 1, minHeight: 0 }
    : { position: 'fixed', inset: 0, visibility: 'hidden', pointerEvents: 'none', zIndex: -1 };
};

const Pages = () => {
  const { pathname } = useLocation();
  const isMenuPage = pathname in menuPages;
  const [visited, setVisited] = useState(['/']);

  useEffect(() => {
    if (isMenuPage) setVisited((prev) => (prev.includes(pathname) ? prev : [...prev, pathname]));
  }, [isMenuPage, pathname]);

  return (
    <>
      {isMenuPage && (
        <Helmet>
          <title>{listPages.find((page) => page.path === pathname)?.title ?? HOME_TITLE}</title>
        </Helmet>
      )}
      <Suspense fallback={null}>
        {Object.entries(menuPages).map(([path, Page]) => {
          const active = path === pathname;
          return (active || visited.includes(path)) && (
            <div key={path} aria-hidden={!active} style={menuPageStyle(path, active)}>
              <Page />
            </div>
          );
        })}
      </Suspense>

      {!isMenuPage && (
        <Suspense fallback={null}>
          <Routes>
            <Route path="/blog/:id" element={<BlogPost />} />
            <Route path="/experience/:id" element={<CompanyDetail />} />
            <Route
              path="/projects/bike-share-toronto/map"
              element={<Navigate to="/projects/bike-share-toronto#bike-share-demo" replace />}
            />
            <Route path="/projects/dal gazette app" element={<Navigate to="/projects/dal-gazette" replace />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      )}
    </>
  );
};

const AppContent = () => {
  const [isLoading, setIsLoading] = useState(true);
  const { pathname, hash } = useLocation();
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    const hide = () => setIsLoading(false);
    if (document.readyState === 'complete') {
      hide();
      return;
    }
    window.addEventListener('load', hide);
    const timer = setTimeout(hide, 400);
    return () => {
      window.removeEventListener('load', hide);
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const prev = prevPathRef.current;
    prevPathRef.current = pathname;
    // the bike map opens over its page, so the page behind it stays where it was
    if (pathname === '/projects/bike-share-toronto' && hash === '#bike-share-demo') return;
    if (prev !== pathname) window.scrollTo(0, 0);
  }, [pathname, hash]);

  const height = pathname === '/photos' ? 'h-dvh' : pathname === '/' ? 'min-h-svh pb-14 lg:pb-1' : 'min-h-svh pb-16 md:pb-24';

  return (
    <>
      {isLoading && <Preloader />}
      <div
        className={`relative flex flex-col ${height} bg-background text-foreground transition-opacity duration-300 ${
          isLoading ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <Navigation />
        <VersionMark onPhotos={pathname === '/photos'} />
        <Pages />
      </div>
    </>
  );
};

/** Sends /blog/ to /blog, so everything below can compare paths exactly. */
const NormalizedApp = () => {
  const { pathname, search, hash } = useLocation();
  const normalized = pathname.replace(/\/+/g, '/').replace(/(.)\/$/, '$1');

  if (normalized !== pathname) {
    return <Navigate to={{ pathname: normalized, search, hash }} replace />;
  }
  return (
    <>
      <Analytics />
      <AppContent />
    </>
  );
};

const App = () => (
  <HelmetProvider>
    <ThemeProvider>
      <Router>
        <NormalizedApp />
      </Router>
    </ThemeProvider>
  </HelmetProvider>
);

export default App;
