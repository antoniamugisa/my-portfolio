import dalGazetteImage from '@/assets/dal-gazette-logo.webp';
import type { Project } from './index';

export const dalGazetteProject: Project = {
  id: "dal gazette app",
  title: "Dal Gazette App",
  demoVideo: "/videos/dal-gazette-demo.mp4",
  heroVideo: "/images/projects/dal-gazette.mp4",
  thumbnailFit: "contain",
  description: "A mobile app for the Dal Gazette, Dalhousie's student newspaper, built with React Native. It loads articles straight from the Gazette's WordPress site, works offline, and can read any story aloud.",
  image: dalGazetteImage,
  technologies: ["React Native", "Expo", "TypeScript", "WordPress REST API"],
  category: "Mobile",
  demoUrl: "#",
  githubUrl: "#",
  featured: false,
  date: "2025-09-27",
  tags: ["React Native", "TypeScript", "News", "Offline Reading", "Text-to-Speech"],
  status: "Ongoing",
};
