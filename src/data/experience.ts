export type Role = {
  title: string;
  duration: string;
  highlights: string[];
  technologies: string[];
};

export type Photo = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
};

export type Company = {
  /** Also the page address: /experience/<id>. */
  id: string;
  name: string;
  position: string;
  years: string;
  location: string;
  website: string;
  intro: string;
  /** Square, shown small beside the name. */
  logo: string;
  /** Newest first. */
  roles: Role[];
  /** The first one opens the page and the rest go below the roles. */
  photos: Photo[];
  caseStudy?: { path: string; label: string };
};

export const companies: Company[] = [
  {
    id: 'compass-visas',
    name: 'Compass Visas',
    position: 'Software Engineer',
    years: '2025 - Present',
    location: 'Toronto, ON',
    website: 'https://compassvisas.com',
    intro: 'I work on the app the Compass team uses to take immigration cases from signed agreements to filed petitions.',
    logo: '/images/experience/compass-visas-logo.webp',
    roles: [
      {
        title: 'Software Engineer',
        duration: 'Oct 2025 - Present',
        highlights: [
          "Build and ship the case management app. It's in daily use, with 100+ clients and 200 cases so far.",
          'Built AI petition review on the Claude API. It reads long PDFs in chunks and backs every finding with a verified quote linked to its source page.',
          'Built an extraction pipeline across OpenAI and Claude models that pulls structured roles and metrics from client resumes and meeting notes.',
          "Designed the permissions that keep an employer to its own part of a client's case, and a model that lets returning clients open a new case without touching the one already filed.",
          "Reworked how clients submit documents, cutting the lawyers' sorting time by 40% and saving 35 hours of manual review a week.",
        ],
        technologies: ['TypeScript', 'React', 'Express', 'Supabase Postgres', 'Claude API', 'OpenAI API', 'Vercel', 'PostHog'],
      },
    ],
    photos: [],
    caseStudy: { path: '/projects/compass-visas', label: 'Read how I built it' },
  },
  {
    id: 'avanade',
    name: 'Avanade',
    position: 'Software Engineer Intern',
    years: '2023 - 2024',
    location: 'Halifax, NS',
    website: 'https://www.avanade.com',
    intro: 'I spent two summers at Avanade, the first on cloud infrastructure and deployments and the second on AI search.',
    logo: '/images/experience/avanade-logo.webp',
    roles: [
      {
        title: 'Summer 2024: AI search',
        duration: 'May 2024 - Aug 2024',
        highlights: [
          'Prototyped a Retrieval-Augmented Generation (RAG) pipeline with Azure Cognitive Search and OpenAI models that answers questions from complex datasets.',
          'Tuned its embedding models and retrieval, raising answer accuracy from 80% to 95% across 25+ benchmark tests.',
          'Built an AI lease document reader that cut search time from minutes to under 10 seconds.',
        ],
        technologies: ['Python', 'RAG', 'OpenAI API', 'Azure Cognitive Search', 'Azure Form Recognizer', 'Azure Functions'],
      },
      {
        title: 'Summer 2023: cloud infrastructure',
        duration: 'May 2023 - Aug 2023',
        highlights: [
          'Automated deployments, taking them from 2 hours to under 15 minutes with a 99.5% success rate.',
          'Managed the Azure compute, storage and networking behind 5,000+ legal documents a day, increasing scalability by 35% at 99.8% uptime.',
        ],
        technologies: ['Azure', 'Kubernetes', 'Docker', 'Terraform', 'PowerShell'],
      },
    ],
    photos: [
      {
        src: '/images/experience/avanade/office-dog.webp',
        width: 1008,
        height: 861,
        alt: 'A golden retriever lying behind a glass door with the Avanade and Accenture logos',
        caption: 'The best coworker in the office.',
      },
      {
        src: '/images/experience/avanade/friends.webp',
        width: 1440,
        height: 1114,
        alt: 'Three people smiling with their arms around each other in a bright meeting room',
        caption: 'Good people.',
      },
      {
        src: '/images/experience/avanade/team.webp',
        width: 1000,
        height: 1333,
        alt: 'Three people standing outside the glass front of the Avanade office',
        caption: 'The team outside our office.',
      },
      {
        src: '/images/experience/avanade/dog-close-up.webp',
        width: 1000,
        height: 1333,
        alt: 'A golden retriever lying on the office floor, looking up at the camera',
        caption: 'My performance review.',
      },
      {
        src: '/images/experience/avanade/badge.webp',
        width: 1000,
        height: 1333,
        alt: 'A Port of Halifax access badge for the PIER on a black lanyard',
        caption: 'My badge for the PIER, where we worked.',
      },
      {
        src: '/images/experience/avanade/pier-event.webp',
        width: 1000,
        height: 1333,
        alt: 'A speaker at a podium beside a large screen that says Shania Twain',
        caption: 'Shania Twain on the big screen at the PIER.',
      },
      {
        src: '/images/experience/avanade/halifax.webp',
        width: 1000,
        height: 1333,
        alt: 'A Halifax street corner with a dark red wooden building under a bright, cloudy sky',
        caption: 'Halifax.',
      },
      {
        src: '/images/experience/avanade/toronto.webp',
        width: 1000,
        height: 1333,
        alt: 'The CN Tower seen through an office window',
        caption: 'Toronto.',
      },
    ],
  },
];
