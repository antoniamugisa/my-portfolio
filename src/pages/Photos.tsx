import React, { useState, useEffect, useRef, useCallback, useLayoutEffect, useMemo, memo } from 'react';
import { useLocation } from 'react-router-dom';
import { X, Compass } from 'lucide-react';
import { photos } from '@/data/photos';
import type { Photo } from '@/data/photos/types';
import { playSound } from '@/lib/sounds';

/** Grid cells per mega-tile (5×5). */
const TILE_MACRO = 5;
const GAP_PX = 12;

/** We render a 3×3 grid of mega-tiles around the camera for seamless infinite scroll. */
const RENDER_TILES = 3;

/** Pixel size of one cell given tile width. */
function cellPx(tileW: number): number {
  const contentW = tileW - GAP_PX;
  return (contentW - (TILE_MACRO - 1) * GAP_PX) / TILE_MACRO;
}

/** One mega-tile of photos (TILE_MACRO × TILE_MACRO grid). */
const MegaTile = memo(function MegaTile({
  tileW,
  worldX,
  worldY,
  photosList,
  onPhotoClick,
  isCenter,
  tx,
  ty,
}: {
  tileW: number;
  worldX: number;
  worldY: number;
  photosList: Photo[];
  onPhotoClick: (id: string) => void;
  isCenter: boolean;
  tx: number;
  ty: number;
}) {
  const total = TILE_MACRO * TILE_MACRO;
  const centerIdx = Math.floor(total / 2);
  const cell = cellPx(tileW);

  const cells: JSX.Element[] = [];
  const numPhotos = photosList.length;
  const tileOffset = ((tx * 7 + ty * 13) % numPhotos + numPhotos) % numPhotos;
  for (let i = 0; i < total; i++) {
    if (isCenter && i === centerIdx) {
      cells.push(<div key="center-hole" className="aspect-square rounded-lg bg-muted/30" aria-hidden />);
      continue;
    }
    const photoIdx = (tileOffset + i) % numPhotos;
    const photo = photosList[photoIdx];
    cells.push(
      <div
        key={`${i}-${photo.id}`}
        className="group relative overflow-hidden rounded-lg cursor-pointer"
        onClick={() => onPhotoClick(photo.id)}
      >
        <div className="aspect-square overflow-hidden bg-background border border-border/40 group-hover:border-primary/50 transition-all duration-300">
          <img
            src={photo.thumb}
            alt={photo.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="eager"
            decoding="async"
            width={480}
            height={480}
            draggable={false}
          />
        </div>
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-end pointer-events-none">
          <div className="p-2 md:p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 w-full">
            <h3 className="text-white font-semibold text-[10px] md:text-xs mb-0.5 line-clamp-2">{photo.title}</h3>
            {photo.location && <p className="text-white/80 text-[9px] md:text-[10px]">{photo.location}</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="absolute box-border grid bg-background"
      style={{
        width: tileW,
        height: tileW,
        left: worldX,
        top: worldY,
        padding: `0 ${GAP_PX}px ${GAP_PX}px 0`,
        gap: GAP_PX,
        gridTemplateColumns: `repeat(${TILE_MACRO}, minmax(0, 1fr))`,
      }}
    >
      {cells}
      {isCenter && (
        <div
          className="pointer-events-none absolute z-10 flex flex-col items-center justify-center rounded-xl border border-border/60 bg-background p-2 text-center shadow-sm sm:p-3 md:p-4"
          style={{
            width: cell,
            height: cell,
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
          role="region"
          aria-label="Photos introduction"
        >
          <h1 className="text-sm sm:text-base md:text-lg lg:text-xl font-bold font-heading mb-1 md:mb-2 bg-primary bg-clip-text text-transparent leading-tight">
            Photos
          </h1>
          <p className="text-[10px] sm:text-xs md:text-sm text-foreground/75 leading-snug px-0.5">
            A gallery into my love for film photography.
          </p>
        </div>
      )}
    </div>
  );
});

const Photos = () => {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const selectedPhotoData = selectedPhoto ? photos.find((p) => p.id === selectedPhoto) : null;
  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);

  const [tileW, setTileW] = useState(0);
  const [viewportW, setViewportW] = useState(0);
  const [viewportH, setViewportH] = useState(0);
  const [showHint, setShowHint] = useState(true);

  /** Camera position (top-left of viewport in world coords). Start centered on center tile. */
  const [camX, setCamX] = useState(0);
  const [camY, setCamY] = useState(0);
  const initializedRef = useRef(false);

  /** Live camera during drag/wheel — updated without React re-renders for smooth mobile pans. */
  const camRef = useRef({ x: 0, y: 0 });
  const baseTileRef = useRef({ x: 0, y: 0 });
  const panRef = useRef<{
    x: number;
    y: number;
    camX: number;
    camY: number;
    moved: boolean;
    pointerId: number;
    samples: { t: number; clientX: number; clientY: number }[];
  } | null>(null);
  const skipPhotoOpenRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const animationRef = useRef<number | null>(null);
  const inertiaRef = useRef<number | null>(null);
  const isCoastingRef = useRef(false);
  const pendingCamRef = useRef<{ x: number; y: number } | null>(null);

  const applyWorldTransform = useCallback((x: number, y: number) => {
    const world = worldRef.current;
    if (!world) return;
    world.style.transform = `translate3d(${-x}px, ${-y}px, 0)`;
  }, []);

  const stopInertia = useCallback(() => {
    if (inertiaRef.current != null) {
      cancelAnimationFrame(inertiaRef.current);
      inertiaRef.current = null;
    }
    isCoastingRef.current = false;
  }, []);

  const commitCamIfNeeded = useCallback((x: number, y: number, force = false) => {
    if (tileW <= 0) {
      setCamX(x);
      setCamY(y);
      return;
    }
    const bx = Math.round(x / tileW);
    const by = Math.round(y / tileW);
    if (force || bx !== baseTileRef.current.x || by !== baseTileRef.current.y) {
      baseTileRef.current = { x: bx, y: by };
      setCamX(x);
      setCamY(y);
    }
  }, [tileW]);

  const scheduleCamCommit = useCallback((x: number, y: number) => {
    pendingCamRef.current = { x, y };
    if (rafRef.current != null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const pending = pendingCamRef.current;
      if (!pending) return;
      pendingCamRef.current = null;
      commitCamIfNeeded(pending.x, pending.y);
    });
  }, [commitCamIfNeeded]);

  /** Coast after finger lift — matches trackpad inertia on desktop. */
  const startInertia = useCallback((vx: number, vy: number) => {
    stopInertia();
    const speed = Math.hypot(vx, vy);
    if (speed < 0.05) {
      commitCamIfNeeded(camRef.current.x, camRef.current.y, true);
      return;
    }

    // Cap so a hard fling doesn’t fly forever
    const maxSpeed = 3.2; // px/ms
    let velX = (vx / speed) * Math.min(speed, maxSpeed);
    let velY = (vy / speed) * Math.min(speed, maxSpeed);
    let lastT = performance.now();
    isCoastingRef.current = true;

    const step = (now: number) => {
      const dt = Math.min(32, now - lastT);
      lastT = now;

      // Exponential friction (~iOS scroll feel)
      const decay = Math.exp(-0.0032 * dt);
      velX *= decay;
      velY *= decay;

      const x = camRef.current.x + velX * dt;
      const y = camRef.current.y + velY * dt;
      camRef.current = { x, y };
      applyWorldTransform(x, y);
      scheduleCamCommit(x, y);

      if (Math.hypot(velX, velY) > 0.04) {
        inertiaRef.current = requestAnimationFrame(step);
      } else {
        inertiaRef.current = null;
        isCoastingRef.current = false;
        commitCamIfNeeded(x, y, true);
      }
    };

    inertiaRef.current = requestAnimationFrame(step);
  }, [stopInertia, applyWorldTransform, scheduleCamCommit, commitCamIfNeeded]);

  const dismissHint = useCallback(() => {
    setShowHint(false);
  }, []);

  const openPhoto = useCallback((id: string) => {
    if (skipPhotoOpenRef.current) {
      skipPhotoOpenRef.current = false;
      return;
    }
    playSound('photo');
    setSelectedPhoto(id);
  }, []);

  const cyclePhotos: Photo[] = useMemo(
    () =>
      photos.length === 0
        ? []
        : Array.from({ length: Math.max(photos.length, TILE_MACRO * TILE_MACRO) }, (_, i) => photos[i % photos.length]),
    []
  );

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      // Ignore zero sizes while the page is display:none (kept mounted but inactive).
      if (cw <= 0 || ch <= 0) return;
      setViewportW(cw);
      setViewportH(ch);
      setTileW((prev) => {
        if (prev > 0) return prev;
        const minTile = Math.max(cw, ch) + 32;
        const preferred = Math.min(1100, Math.max(480, Math.round(cw - 24)));
        return Math.round(Math.max(480, minTile, preferred));
      });
    };
    measure();
    const ro = new ResizeObserver(() => requestAnimationFrame(measure));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (tileW <= 0 || viewportW <= 0 || viewportH <= 0 || initializedRef.current) return;
    initializedRef.current = true;
    const x = tileW / 2 - viewportW / 2;
    const y = tileW / 2 - viewportH / 2;
    camRef.current = { x, y };
    baseTileRef.current = { x: Math.round(x / tileW), y: Math.round(y / tileW) };
    applyWorldTransform(x, y);
    setCamX(x);
    setCamY(y);
  }, [tileW, viewportW, viewportH, applyWorldTransform]);

  // Keep transform in sync when React cam state changes (recenter / wrap commits).
  useLayoutEffect(() => {
    if (panRef.current?.moved || isCoastingRef.current) return;
    camRef.current = { x: camX, y: camY };
    applyWorldTransform(camX, camY);
  }, [camX, camY, applyWorldTransform]);

  const recenter = useCallback(() => {
    stopInertia();
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    const targetX = tileW / 2 - viewportW / 2;
    const targetY = tileW / 2 - viewportH / 2;
    const startX = camRef.current.x;
    const startY = camRef.current.y;
    const duration = 400;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const x = startX + (targetX - startX) * eased;
      const y = startY + (targetY - startY) * eased;

      camRef.current = { x, y };
      applyWorldTransform(x, y);
      scheduleCamCommit(x, y);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        animationRef.current = null;
        commitCamIfNeeded(x, y, true);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [tileW, viewportW, viewportH, applyWorldTransform, scheduleCamCommit, commitCamIfNeeded, stopInertia]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      stopInertia();
      dismissHint();
      const next = {
        x: camRef.current.x + e.deltaX,
        y: camRef.current.y + e.deltaY,
      };
      camRef.current = next;
      applyWorldTransform(next.x, next.y);
      scheduleCamCommit(next.x, next.y);
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [dismissHint, applyWorldTransform, scheduleCamCommit, stopInertia]);

  useEffect(() => {
    if (!showHint) return;
    const timer = window.setTimeout(() => setShowHint(false), 4500);
    return () => window.clearTimeout(timer);
  }, [showHint]);

  // Native pointer listeners — smoother than React synthetic events on mobile touch.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      skipPhotoOpenRef.current = false;
      stopInertia();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      const now = performance.now();
      panRef.current = {
        x: e.clientX,
        y: e.clientY,
        camX: camRef.current.x,
        camY: camRef.current.y,
        moved: false,
        pointerId: e.pointerId,
        samples: [{ t: now, clientX: e.clientX, clientY: e.clientY }],
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const pan = panRef.current;
      if (!pan || e.pointerId !== pan.pointerId) return;
      const dx = e.clientX - pan.x;
      const dy = e.clientY - pan.y;
      if (!pan.moved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
        pan.moved = true;
        dismissHint();
        try {
          el.setPointerCapture(pan.pointerId);
        } catch {
          /* ignore */
        }
      }
      if (!pan.moved) return;

      const now = performance.now();
      pan.samples.push({ t: now, clientX: e.clientX, clientY: e.clientY });
      // Keep a short window for velocity (last ~100ms)
      while (pan.samples.length > 2 && now - pan.samples[0].t > 100) {
        pan.samples.shift();
      }

      const x = pan.camX - dx;
      const y = pan.camY - dy;
      camRef.current = { x, y };
      applyWorldTransform(x, y);
      scheduleCamCommit(x, y);
    };

    const velocityFromSamples = (samples: { t: number; clientX: number; clientY: number }[]) => {
      if (samples.length < 2) return { vx: 0, vy: 0 };
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = last.t - first.t;
      if (dt <= 0) return { vx: 0, vy: 0 };
      // Finger velocity → camera velocity (opposite of finger)
      return {
        vx: -(last.clientX - first.clientX) / dt,
        vy: -(last.clientY - first.clientY) / dt,
      };
    };

    const endPan = (e: PointerEvent) => {
      const pan = panRef.current;
      if (!pan || e.pointerId !== pan.pointerId) return;
      if (pan.moved) {
        skipPhotoOpenRef.current = true;
        try {
          el.releasePointerCapture(pan.pointerId);
        } catch {
          /* ignore */
        }
        // Include final point for a better fling estimate
        pan.samples.push({ t: performance.now(), clientX: e.clientX, clientY: e.clientY });
        const { vx, vy } = velocityFromSamples(pan.samples);
        panRef.current = null;
        startInertia(vx, vy);
        return;
      }
      panRef.current = null;
    };

    const onPointerCancel = (e: PointerEvent) => {
      const pan = panRef.current;
      if (!pan || e.pointerId !== pan.pointerId) return;
      if (pan.moved) {
        try {
          el.releasePointerCapture(pan.pointerId);
        } catch {
          /* ignore */
        }
        commitCamIfNeeded(camRef.current.x, camRef.current.y, true);
      }
      panRef.current = null;
    };

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', endPan);
    el.addEventListener('pointercancel', onPointerCancel);
    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', endPan);
      el.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [dismissHint, applyWorldTransform, scheduleCamCommit, commitCamIfNeeded, stopInertia, startInertia]);

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      if (animationRef.current != null) cancelAnimationFrame(animationRef.current);
      if (inertiaRef.current != null) cancelAnimationFrame(inertiaRef.current);
    };
  }, []);

  useEffect(() => {
    if (!selectedPhoto) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPhoto(null);
      } else if (e.key === 'ArrowLeft') {
        const idx = photos.findIndex((p) => p.id === selectedPhoto);
        setSelectedPhoto(photos[idx > 0 ? idx - 1 : photos.length - 1].id);
      } else if (e.key === 'ArrowRight') {
        const idx = photos.findIndex((p) => p.id === selectedPhoto);
        setSelectedPhoto(photos[idx < photos.length - 1 ? idx + 1 : 0].id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPhoto]);

  const location = useLocation();
  const isPhotosActive = location.pathname === '/photos';

  useEffect(() => {
    if (!isPhotosActive) {
      setSelectedPhoto(null);
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = selectedPhoto ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [selectedPhoto, isPhotosActive]);

  // Remeasure when returning from another page (layout may have changed while hidden).
  useLayoutEffect(() => {
    if (!isPhotosActive) return;
    const el = containerRef.current;
    if (!el) return;
    const cw = el.clientWidth;
    const ch = el.clientHeight;
    if (cw <= 0 || ch <= 0) return;
    setViewportW(cw);
    setViewportH(ch);
    applyWorldTransform(camRef.current.x, camRef.current.y);
  }, [isPhotosActive, applyWorldTransform]);

  // Load full-res only when lightbox opens (grid uses thumbs only).
  useEffect(() => {
    if (!selectedPhotoData) {
      setLightboxSrc(null);
      return;
    }
    let cancelled = false;
    setLightboxSrc(selectedPhotoData.thumb);
    selectedPhotoData.loadFull().then((src) => {
      if (!cancelled && src) setLightboxSrc(src);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedPhotoData]);

  const tiles = useMemo(() => {
    if (tileW <= 0 || photos.length === 0) return [];
    const result: { tx: number; ty: number; worldX: number; worldY: number; isCenter: boolean }[] = [];
    const baseTileX = Math.round(camX / tileW);
    const baseTileY = Math.round(camY / tileW);
    const half = Math.floor(RENDER_TILES / 2);
    for (let dy = -half; dy <= half; dy++) {
      for (let dx = -half; dx <= half; dx++) {
        const tx = baseTileX + dx;
        const ty = baseTileY + dy;
        result.push({
          tx,
          ty,
          worldX: tx * tileW,
          worldY: ty * tileW,
          isCenter: tx === 0 && ty === 0,
        });
      }
    }
    return result;
  }, [camX, camY, tileW, photos.length]);

  if (photos.length === 0) {
    return (
      <div className="min-h-screen bg-background pt-20 md:pt-24 flex flex-col">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl flex-grow flex flex-col items-center justify-center py-20">
          <h1 className="text-4xl font-bold font-heading mb-4 bg-primary bg-clip-text text-transparent text-center">
            Photos
          </h1>
          <p className="text-foreground/70 text-center mb-8">A gallery into my love for film photography.</p>
          <p className="text-center text-foreground/60">
            Photo gallery coming soon — add photos to{' '}
            <code className="text-xs bg-muted px-2 py-1 rounded">src/data/photos/index.ts</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full min-h-0 bg-background flex flex-col overflow-hidden relative">
      <div
        ref={containerRef}
        className="flex-1 min-h-0 w-full overflow-hidden cursor-grab active:cursor-grabbing touch-none select-none"
        style={{ touchAction: 'none', WebkitUserSelect: 'none' }}
      >
        <div className="relative w-full h-full overflow-hidden">
          <div
            ref={worldRef}
            className="absolute left-0 top-0 will-change-transform"
            style={{ transform: `translate3d(${-camX}px, ${-camY}px, 0)` }}
          >
            {tiles.map(({ tx, ty, worldX, worldY, isCenter }) => (
              <MegaTile
                key={`${tx},${ty}`}
                tileW={tileW}
                worldX={worldX}
                worldY={worldY}
                photosList={cyclePhotos}
                onPhotoClick={openPhoto}
                isCenter={isCenter}
                tx={tx}
                ty={ty}
              />
            ))}
          </div>
        </div>
      </div>

      {showHint && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-24 z-30 flex justify-center px-4 md:bottom-28"
          aria-hidden
        >
          <p className="rounded-full border border-border/50 bg-background/85 px-4 py-2 text-[13px] md:text-sm text-foreground/70 shadow-sm backdrop-blur-sm animate-in fade-in duration-500">
            Drag to explore
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={recenter}
        className="absolute bottom-6 right-6 md:bottom-8 md:right-10 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-border/60 bg-background/90 text-foreground shadow-lg backdrop-blur-sm transition hover:bg-primary hover:text-primary-foreground hover:border-primary"
        aria-label="Back to center"
        title="Back to center"
      >
        <Compass className="h-6 w-6" strokeWidth={1.75} />
      </button>

      {selectedPhotoData && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div className="max-w-7xl max-h-[90vh] relative w-full h-full flex items-center justify-center">
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 text-white hover:text-primary transition-colors z-10 p-2 rounded-full hover:bg-white/10"
              aria-label="Close lightbox"
            >
              <X size={24} />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const idx = photos.findIndex((p) => p.id === selectedPhoto);
                    setSelectedPhoto(photos[idx > 0 ? idx - 1 : photos.length - 1].id);
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-primary transition-colors z-10 p-3 rounded-full hover:bg-white/10"
                  aria-label="Previous photo"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const idx = photos.findIndex((p) => p.id === selectedPhoto);
                    setSelectedPhoto(photos[idx < photos.length - 1 ? idx + 1 : 0].id);
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-primary transition-colors z-10 p-3 rounded-full hover:bg-white/10"
                  aria-label="Next photo"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </>
            )}

            <div className="max-w-full max-h-[90vh] relative" onClick={(e) => e.stopPropagation()}>
              <img
                src={lightboxSrc || selectedPhotoData.thumb}
                alt={selectedPhotoData.title}
                className="max-w-full max-h-[90vh] object-contain"
                decoding="async"
                fetchPriority="high"
              />

              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
                <h3 className="text-xl font-semibold mb-2">{selectedPhotoData.title}</h3>
                {selectedPhotoData.description && (
                  <p className="text-white/90 mb-2">{selectedPhotoData.description}</p>
                )}
                {selectedPhotoData.location && (
                  <div className="flex flex-wrap gap-4 text-sm text-white/80">
                    <span>📍 {selectedPhotoData.location}</span>
                  </div>
                )}
                {selectedPhotoData.tags && selectedPhotoData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {selectedPhotoData.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-xs border border-white/30"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {photos.length > 1 && (
              <div className="absolute top-4 left-4 text-white/80 text-sm z-10">
                {photos.findIndex((p) => p.id === selectedPhoto) + 1} / {photos.length}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Photos;
