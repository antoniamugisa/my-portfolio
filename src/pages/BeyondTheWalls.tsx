import { ArrowLeft, ArrowUpRight, Crosshair, Moon, Pause, Play, RotateCcw, Sun, Zap } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Link, useLocation } from 'react-router-dom';
import { useThemeContext } from '@/contexts/ThemeContext';
import { Sky } from '@/components/titans/Sky';
import { Wings } from '@/components/Wings';
import React, { useEffect, useRef, useState } from 'react';
import '@/components/titans/titans.css';
import { Landscape, Flock } from '@/components/titans/Landscape';
import { titanAnatomy } from '@/components/titans/anatomy';
import { AttackTitanFigure, Cloud, House, ScoutFigure, TitanFigure, Tree } from '@/components/titans/figures';

/**
 * Titans' poses are drawn "on twos", like hand-drawn animation: the walk and
 * run cycles step through a fixed set of poses while the body still glides
 * smoothly across the screen. That reads as drawn rather than tweened, and
 * because a memoised figure only redraws when its pose changes, it keeps the
 * many limb shapes from being restyled on every frame.
 */
const POSES_PER_CYCLE = 24;
const onTwos = (phase: number) => Math.round((phase * POSES_PER_CYCLE) / (Math.PI * 2)) * ((Math.PI * 2) / POSES_PER_CYCLE);
const TitanPose = React.memo(TitanFigure);
const AttackTitanPose = React.memo(AttackTitanFigure);
import {
  LAUNCH,
  RISE,
  SCOUT_SCALE,
  SHIFTER_SCALE,
  bob,
  landSquash,
  createSim,
  groundY,
  lift,
  mirror,
  sceneSize,
  step,
  targetTitan,
  titanPoint,
  transform,
  type Prop,
  type Sim,
} from '@/components/titans/sim';

/** Static scenery only re-renders when it shakes. */
const PropView = React.memo(function PropView({ p, g, dx }: { p: Prop; g: number; dx: number }) {
  return p.kind === 'house' ? (
    <g transform={`translate(${p.x + dx} ${g})`}>
      <House
        w={p.w}
        h={p.h}
        roof={p.roof}
        chimney={p.chimney}
        fill={p.layer === 'front' ? 'var(--aot-prop-front)' : 'var(--aot-prop-back)'}
      />
    </g>
  ) : (
    <g transform={`translate(${p.x + dx} ${g}) rotate(${dx * 0.8})`}>
      <Tree w={p.w} h={p.h} />
    </g>
  );
});

const shakeOffset = (p: Prop) => (p.shake > 0 ? Math.sin(p.shake * 70) * 2.2 * (p.shake / 0.5) : 0);

const BeyondTheWalls = () => {
  const { theme } = useThemeContext();
  const { state } = useLocation();
  const [night, setNight] = useState(theme === 'dark');
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [slow, setSlow] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<Sim | null>(null);
  if (!simRef.current) {
    const { W, H } = sceneSize(window.innerWidth, window.innerHeight);
    simRef.current = createSim(W, H);
  }
  const [, setFrame] = useState(0);
  const redraw = () => setFrame((f) => (f + 1) % 1e6);

  // Rebuild only when the logical stage dimensions change.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (!width || !height) return;
      const { W, H } = sceneSize(width, height);
      if (W !== simRef.current!.W || H !== simRef.current!.H) {
        simRef.current = createSim(W, H);
        redraw();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const preferenceChanged = () => setPaused(reduce.matches);
    let raf = 0;
    let last = 0;
    // On a device that can't keep up, draw every other frame (a steady 30 fps)
    // rather than stutter. The simulation still steps every frame, so motion
    // speed is unchanged either way.
    let avgFrame = 1000 / 60;
    let halfRate = false;
    let tick = 0;
    let onScreen = false;

    const loop = (now: number) => {
      const gap = last ? now - last : 1000 / 60;
      const dt = Math.min(0.05, gap / 1000);
      last = now;
      if (simRef.current) step(simRef.current, slow ? dt * .35 : dt);
      avgFrame += (gap - avgFrame) * 0.05;
      if (!halfRate && avgFrame > 21) halfRate = true;
      else if (halfRate && avgFrame < 15) halfRate = false;
      if (!halfRate || ++tick % 2 === 0) redraw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (raf || paused || document.hidden || !onScreen) return;
      last = 0;
      avgFrame = 1000 / 60;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const sync = () => (paused || document.hidden || !onScreen ? stop() : start());

    // only animate while the town is on screen (and not hidden by the router cache)
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    if (wrapRef.current) io.observe(wrapRef.current);
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', preferenceChanged);
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      reduce.removeEventListener('change', preferenceChanged);
    };
  }, [paused, slow]);

  const sim = simRef.current;
  const { W, H, k } = sim;
  const g = groundY(sim);
  const animated = !paused;
  const eren = sim.scouts.find(sc => sc.who === 'eren' && sc.state !== 'away');
  const available = sim.titans.find(t => t.state === 'walk' && !t.clicked && !t.targeted && t.x > 0 && t.x < W);


  const props = (layer: Prop['layer']) =>
    sim.props
      .filter((p) => p.layer === layer)
      .map((p) => <PropView key={p.id} p={p} g={g} dx={shakeOffset(p)} />);

  return (
    <main className="aot-scene" data-night={night}>
      <Helmet><title>Beyond the Walls · Antonia Mugisa</title></Helmet>
      <div className="aot-stage" ref={wrapRef}>
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none">
        <Sky width={W} height={H}/>
        <defs>
          {/* nothing is drawn below the ground line */}
          <clipPath id="aot-above-ground">
            <rect x={-100} y={-H * 3} width={W + 200} height={H * 3 + g} />
          </clipPath>
        </defs>
        <g transform={`translate(0 ${g}) scale(${k})`}>
          <Landscape width={W/k} />
          <Flock width={W/k} time={sim.time} />
        </g>
        {sim.clouds.map((c) => (
          <g key={c.id} opacity=".33" transform={`translate(${c.x} ${c.y}) scale(1 .48)`}>
            <Cloud w={c.w} puff={c.puff} />
          </g>
        ))}
        <path d={sim.farPath} fill="var(--aot-far)" />
        {props('back')}

        <g clipPath="url(#aot-above-ground)">
        {sim.titans.map((t) => {
          const m = mirror(t);
          const clickable = animated && t.state === 'walk' && !t.targeted && !t.clicked;
          const lit = (clickable && sim.hover === t.id) || (t.clicked && t.state === 'walk');
          // as a titan topples, raise it by half its body depth so it ends up
          // lying on the ground rather than sinking through it
          const rest = 15 * t.s * t.sx * Math.sin((t.fall * Math.PI) / 180);
          return (
            <g
              key={t.id}
              opacity={t.opacity}
              transform={`translate(${t.x} ${g - bob(t) * t.s - rest}) rotate(${-t.fall * m}) scale(${m * t.s * t.sx} ${t.s})`}
              style={{
                ...(lit
                  ? ({ '--aot-titan': 'var(--aot-titan-lit)', '--aot-titan-far': 'var(--aot-titan-far-lit)' } as React.CSSProperties)
                  : null),
                ...(clickable ? { pointerEvents: 'visiblePainted', cursor: 'crosshair' } : null),
              }}
              onPointerDown={clickable ? () => targetTitan(sim, t.id) : undefined}
              onPointerEnter={clickable ? () => (sim.hover = t.id) : undefined}
              onPointerLeave={clickable ? () => (sim.hover = 0) : undefined}
            >
              <TitanPose look={t.look} phase={onTwos(t.phase)} stride={t.state === 'walk' ? 1 : 0} />
            </g>
          );
        })}
        {sim.shifter && (() => {
          const sh = sim.shifter;
          const grow = sh.stage === 'rise' ? 0.15 + 0.85 * (1 - (1 - sh.t / RISE) ** 3) : 1;
          const S = SHIFTER_SCALE * k * grow;
          const shake = sh.stage === 'roar' ? Math.sin(sh.t * 60) * 1.2 : 0;
          return (
            <g transform={`translate(${sh.x + shake} ${g}) scale(${-sh.dir * S} ${S})`}>
              <AttackTitanPose
                run={onTwos(sh.run)}
                stride={sh.stage === 'run' ? Math.round(Math.min(1, sh.t / 0.4) * 4) / 4 : 0}
              />
            </g>
          );
        })()}
        </g>

        {/* front of town: a low row of rooftops hides titans' feet, then the near houses */}
        <path d={sim.frontRowPath} fill="var(--aot-prop-back)" stroke="var(--aot-prop-line)" strokeWidth={0.6} />
        {props('front')}
        <line x1={0} y1={g} x2={W} y2={g} stroke="var(--aot-prop-line)" strokeWidth={1} />

        {sim.puffs.map((p) => {
          const q = p.t / p.life;
          return (
            <circle
              key={p.id}
              cx={p.x}
              cy={p.y}
              r={p.r0 + (p.r1 - p.r0) * Math.sqrt(q)}
              fill="var(--aot-titan-detail)"
              opacity={p.o * (1 - q)}
            />
          );
        })}

        {sim.bolts.map((b) => {
          const q = b.t / 0.4;
          const flick = Math.sin(b.t * 80) > -0.3 ? 1 : 0.3;
          return (
            <g key={b.id} opacity={(1 - q) * flick}>
              <path d={b.d} fill="none" stroke="var(--aot-bolt)" strokeWidth={5} strokeOpacity={0.45} strokeLinejoin="round" />
              <path d={b.d} fill="none" stroke="var(--aot-bolt)" strokeWidth={1.8} strokeLinejoin="round" />
            </g>
          );
        })}

        {sim.slashes.map((s) => {
          const q = s.t / 0.5;
          const r = 15 * k;
          return (
            <path
              key={s.id}
              d={`M${s.x + s.m * r} ${s.y - r * 0.6} Q${s.x - s.m * r * 0.2} ${s.y + r * 0.4} ${s.x - s.m * r} ${s.y + r * 0.2}`}
              fill="none"
              stroke="var(--shine)"
              strokeWidth={3.6 * (1 - q) + 0.4}
              strokeLinecap="round"
              opacity={0.9 * (1 - q)}
            />
          );
        })}

        {/* a bouncing marker over titans you've clicked */}
        {sim.titans
          .filter((t) => t.clicked && t.state === 'walk')
          .map((t) => {
            const c = titanPoint(sim, t, titanAnatomy(t.look).crown);
            const y = c.y - (10 + Math.abs(Math.sin(sim.time * 6)) * 5) * k;
            const s = 5 * k;
            return (
              <path key={`mark-${t.id}`} d={`M${c.x - s} ${y - s} L${c.x + s} ${y - s} L${c.x} ${y} Z`} fill="var(--aot-ink)" />
            );
          })}

        {sim.scouts.map((sc) => {
          if (sc.state === 'away') return null;
          const S = SCOUT_SCALE * k;
          const perched = sc.state === 'perch' || sc.state === 'launch';
          const crouch = sc.state === 'launch' ? Math.sin((sc.t / LAUNCH) * (Math.PI / 2)) : landSquash(sc.land);
          return (
            <g key={sc.who}>
              {sc.wires.map((w, i) => (
                <line
                  key={i}
                  x1={sc.pos.x}
                  y1={sc.pos.y - lift(sim)}
                  x2={w.x}
                  y2={w.y}
                  stroke="var(--aot-ink)"
                  strokeWidth={1}
                  strokeOpacity={0.6}
                />
              ))}
              {sc.state === 'perch' || sc.state === 'launch' ? (
                <g
                  transform={`translate(${sc.pos.x} ${sc.pos.y}) scale(${sc.face * S * (1 + crouch * 0.12)} ${S * (1 - crouch * 0.24)})`}
                >
                  <ScoutFigure who={sc.who} wave={sim.time * 5} pose="perch" lag={sc.capeLag} />
                </g>
              ) : (
                <g transform={`translate(${sc.pos.x} ${sc.pos.y - lift(sim)}) rotate(${sc.angle + sc.spin}) scale(${S})`}>
                  <ScoutFigure who={sc.who} wave={sim.time * 14} pose="fly" lag={sc.capeLag} />
                </g>
              )}
              {/* Eren can be clicked to transform: a generous invisible hit area */}
              {sc.who === 'eren' && animated && !sim.shifter && (
                <circle
                  cx={sc.pos.x}
                  cy={perched ? sc.pos.y - 12 * S : sc.pos.y - lift(sim)}
                  r={18 * Math.max(k, 0.8)}
                  fill="transparent"
                  style={{ pointerEvents: 'all', cursor: 'pointer' }}
                  onClick={() => transform(sim, sc)}
                />
              )}
            </g>
          );
        })}
      </svg>
      <header className="aot-header">
        <Link to={state?.from ?? '/'}><ArrowLeft size={17}/> Back</Link>
        <Link to="/projects/beyond-the-walls">How I built this <ArrowUpRight size={16}/></Link>
        <button onClick={() => setNight(!night)} aria-label={night ? 'Switch to sunset' : 'Switch to night'}>
          {night ? <Sun size={19}/> : <Moon size={19}/>}
        </button>
      </header>
      <div className="aot-title">
        <div><Wings size={25}/> Attack on Titan <span/> Fan animation</div>
        <h1>Beyond<br/>the Walls</h1>
      </div>
      </div>
      <footer className="aot-controls">
        <button className="aot-target" disabled={!available || paused}
          onClick={() => available && targetTitan(sim, available.id)}>
          <Crosshair size={18}/> <span>{paused ? 'Paused' : available ? 'Target a titan' : 'Scouting…'}</span>
        </button>
        <div className="aot-playback">
          <button onClick={() => setPaused(!paused)} title={paused ? 'Play' : 'Pause'} aria-label={paused ? 'Play' : 'Pause'}>
            {paused ? <Play size={17} fill="currentColor"/> : <Pause size={17} fill="currentColor"/>}
          </button>
          <button aria-pressed={slow} title="Slow motion" aria-label="Slow motion" onClick={() => setSlow(!slow)}>
            {slow ? '0.35×' : '1×'}
          </button>
          <button aria-label="Restart scene" title="Restart scene" onClick={() => {simRef.current = createSim(W, H); redraw();}}>
            <RotateCcw size={17}/>
          </button>
        </div>
        <button className="aot-transform" disabled={paused || !eren} onClick={() => eren && transform(sim, eren)}>
          <Zap size={16} fill="currentColor"/> {eren ? 'Transform' : 'Returning…'}
        </button>
      </footer>
    </main>
  );
};

export default BeyondTheWalls;
