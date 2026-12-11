import type { Project } from './index';

export const beyondTheWallsProject: Project = {
  id: 'beyond-the-walls',
  title: 'Beyond the Walls',
  category: 'Creative Coding',
  description: 'An interactive Attack on Titan fan animation. Pick a titan and watch a scout improvise a route across the rooftops.',
  image: '/images/beyond-the-walls.webp',
  date: '2026-12-11',
  status: 'Completed',
  technologies: ['React', 'TypeScript', 'SVG'],
  tags: ['Animation', 'Simulation'],
  featured: false,
  demoUrl: '/aot',
  githubUrl: '',
  longDescription: `This started as a little town at the bottom of my portfolio. I kept adding details, from a scarf that trails through a turn to rooftops that shake when a titan falls. Eventually the town needed its own page.

Every figure is drawn with SVG paths. You can pause mid-stride, slow the scene down or trigger a transformation and follow the lightning all the way to the ground.`,
  architecture: `The simulation keeps track of where each scout is, which rooftop is free and who is already chasing a titan. When you select a target, the nearest available scout launches. If everyone is in flight, the target stays marked until a scout lands.

A scout swings along a quadratic Bézier curve. Moving the middle control point changes how far they dip between buildings. The cape has its own angle and velocity, so it keeps moving for a moment after the scout lands.`,
  challenges: `The tricky part was making a walk feel hand-drawn while keeping the character moving smoothly. I split the motion in two. The body travels continuously across the scene, but the limbs cycle through 24 poses. React can reuse the same drawing until the next pose.

The renderer and the simulation share measurements for each titan’s head and shoulders. That keeps the scout’s destination lined up with a moving figure, even when the figure turns or changes size.`,
};
