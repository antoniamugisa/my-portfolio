/** What a page's browser tab and link preview say. */
export type PageMeta = {
  path: string;
  title: string;
  description: string;
  /** Site path of a 1200x630 image. Without one, the page uses the site's own preview image. */
  image?: string;
  type?: 'website' | 'article';
};

export const HOME_TITLE = 'Antonia Mugisa - Software Engineer';

export const pageTitle = (name: string) => `${name} | Antonia Mugisa`;

export const listPages: PageMeta[] = [
  {
    path: '/experience',
    title: pageTitle('Experiences'),
    description: "Where I've worked and what I did there.",
  },
  {
    path: '/projects',
    title: pageTitle('Projects'),
    description: 'Open-data maps, an anime diary, and tools that feel more human.',
  },
  {
    path: '/blog',
    title: pageTitle('Writings'),
    description: 'My thoughts on tech, life, and everything in between.',
  },
  {
    path: '/interests',
    title: pageTitle('Recs'),
    description: "Movies, shows, albums, games and reads I've loved lately.",
  },
  {
    path: '/photos',
    title: pageTitle('Photos'),
    description: 'A gallery into my love for film photography.',
  },
];
