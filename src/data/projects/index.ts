import { emotifProject } from './emotif';
import { anidojoProject } from './anidojo';
import { dalGazetteProject } from './dalGazette';
import { bikeShareTorontoProject } from './bikeShareToronto';
import { compassVisasProject } from './compassVisas';

/** What a project's card and page header show. Its write-up lives in src/pages/case-studies. */
export interface Project {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  demoUrl: string;
  githubUrl: string;
  date: string;
  demoVideo?: string;
  /** Text for an external demo link, when it isn't a live app (e.g. "Devpost"). Default "Live Demo". */
  demoLabel?: string;
  /** Short silent loop for the top of the case study, when the preview clip doesn't fit there. */
  heroVideo?: string;
  /** Short looping preview shown on the projects grid thumbnail */
  thumbnailVideo?: string;
  /** Background image behind an inset thumbnail video */
  thumbnailBackground?: string;
  /** How the thumbnail video fits the card. Default cover. */
  thumbnailFit?: 'cover' | 'contain';
}

export const projects: Project[] = [
  compassVisasProject,
  bikeShareTorontoProject,
  dalGazetteProject,
  anidojoProject,
  emotifProject,
];
