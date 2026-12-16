import anidojoImage from '@/assets/anidojo-logo.webp';
import type { Project } from './index';

export const anidojoProject: Project = {
  id: "anidojo",
  title: "Anidojo",
  demoVideo: "/videos/anidojo-demo.mp4",
  heroVideo: "/images/projects/anidojo.mp4",
  thumbnailBackground: "/images/projects/anidojo-bg.webp",
  description: "Letterboxd for anime. Log what you watch, rate it in half stars, write reviews people can like and comment on, make ranked lists and follow friends. Server-rendered Next.js on Supabase, rebuilt from 12,000 lines to under 1,900.",
  image: anidojoImage,
  technologies: ["Next.js", "React", "TypeScript", "Supabase", "Postgres", "Tailwind CSS", "Playwright"],
  category: "Full Stack",
  demoUrl: "https://anidojo.vercel.app",
  githubUrl: "https://github.com/antoniamugisa/anidojo",
  featured: true,
  date: "2026-12-16",
  tags: ["Anime", "Reviews", "Supabase", "Next.js", "Row Level Security"],
  status: "Completed",
};
