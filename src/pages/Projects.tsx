import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ListPage } from '@/components/ListPage';
import { YearFilter } from '@/components/YearFilter';
import { projects } from '@/data/projects';
import { useYearFilter } from '@/hooks/use-year-filter';
import { playSound } from '@/lib/sounds';

function PreviewVideo({
  src,
  poster,
  className,
  /** Stagger start so multiple demos don’t fight for bandwidth on land. */
  loadDelayMs = 0,
}: {
  src: string;
  poster?: string;
  className: string;
  loadDelayMs?: number;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [shouldLoad, setShouldLoad] = useState(loadDelayMs === 0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setShouldLoad(true), loadDelayMs);
    return () => window.clearTimeout(t);
  }, [loadDelayMs]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !shouldLoad) return;

    const markReady = () => setReady(true);
    const play = () => el.play().then(markReady, () => {});
    el.addEventListener('canplay', play);
    el.addEventListener('playing', markReady);
    // Fetch right away, and play once enough has arrived.
    el.load();
    play();

    return () => {
      el.removeEventListener('canplay', play);
      el.removeEventListener('playing', markReady);
    };
  }, [shouldLoad, src]);

  return (
    <video
      ref={ref}
      src={shouldLoad ? src : undefined}
      poster={poster}
      muted
      loop
      playsInline
      autoPlay={shouldLoad}
      preload={shouldLoad ? 'auto' : 'none'}
      className={`${className} transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}

const Projects = () => {
  const { shown, filter } = useYearFilter(projects, (project) => [Number(project.date.slice(0, 4))]);
  // Collect video indices so we can stagger only video cards, not static ones.
  let videoOrder = 0;

  return (
    <ListPage wide introGap="mb-6" intro="Things I've built that I'm proud of and still like talking about.">
      <YearFilter {...filter} />
      <div className="mt-6 grid md:grid-cols-2 gap-6 md:mt-8 md:gap-8">
        {shown.map((project, index) => {
          const previewVideo = project.thumbnailVideo || project.demoVideo;
          const fitToVideo = project.thumbnailFit === 'contain';
          const priority = index < 2;
          const videoLoadDelay = previewVideo ? videoOrder++ * 280 : 0;

          return (
          <Link
            key={project.id}
            to={`/projects/${project.id}`}
            onClick={() => playSound('project')}
            className="group block"
          >
            <div
              className={
                fitToVideo
                  ? 'relative overflow-hidden rounded-lg bg-muted/40'
                  : 'relative h-64 md:h-72 overflow-hidden rounded-lg bg-muted/40'
              }
            >
              {previewVideo && project.thumbnailBackground ? (
                <>
                  <img
                    src={project.thumbnailBackground}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="eager"
                    decoding="async"
                    fetchPriority={priority ? 'high' : 'auto'}
                  />
                  <div className="absolute inset-0 flex items-center justify-center p-4 md:p-5">
                    <PreviewVideo
                      src={previewVideo}
                      loadDelayMs={videoLoadDelay}
                      className="max-h-full w-full max-w-[94%] rounded-lg object-contain shadow-lg"
                    />
                  </div>
                </>
              ) : previewVideo ? (
                <>
                  {/* Poster stays visible until the video can play */}
                  <img
                    src={project.image}
                    alt=""
                    aria-hidden
                    className={
                      fitToVideo
                        ? 'pointer-events-none absolute inset-0 h-full w-full object-contain opacity-90'
                        : 'pointer-events-none absolute inset-0 h-full w-full object-cover'
                    }
                    loading="eager"
                    decoding="async"
                  />
                  <PreviewVideo
                    src={previewVideo}
                    poster={project.image}
                    loadDelayMs={videoLoadDelay}
                    className={
                      fitToVideo
                        ? 'relative z-[1] block w-full h-auto'
                        : 'relative z-[1] h-full w-full object-cover'
                    }
                  />
                </>
              ) : (
                <img
                  src={project.image}
                  alt={project.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  loading={priority ? 'eager' : 'lazy'}
                  decoding="async"
                  fetchPriority={priority ? 'high' : 'auto'}
                  width={800}
                  height={450}
                />
              )}
            </div>

            <p className="mt-2 text-[15px] md:text-base font-normal text-foreground/45 leading-relaxed">
              {new Date(project.date).getFullYear()} / {project.category}
            </p>
            <h2 className="mt-0.5 text-[15px] md:text-base font-normal text-foreground leading-relaxed">
              {project.title}
            </h2>
          </Link>
          );
        })}
      </div>
    </ListPage>
  );
};

export default Projects;
