
export const experiences = [
  {
    company: "Compass Visas",
    position: "Software Engineer",
    duration: "Oct 2025 - Present",
    location: "Toronto, ON",
    highlights: [
      "Build and ship the firm's case management platform, used daily by 100+ clients across 200 cases: four portals, 80 screens and 84 tables in about 184,000 lines of TypeScript.",
      "Built AI petition review on the Claude API. It reads long PDFs in chunks and backs every finding with a verified quote linked to its source page.",
      "Built an extraction pipeline across OpenAI and Claude models that pulls structured roles and metrics from client resumes and meeting notes.",
      "Designed the permissions that keep an employer to its own part of a client's case, and a model that lets returning clients open a new case without touching the one already filed.",
      "Reworked how clients submit documents, cutting the lawyers' sorting time by 40% and saving 35 hours of manual review a week.",
    ],
    technologies: ["TypeScript", "React", "Express", "Supabase Postgres", "Claude API", "OpenAI API", "Vercel", "PostHog"]
  },
  {
    company: "Avanade",
    position: "Software Engineer Intern",
    duration: "May 2024 - Aug 2024",
    location: "Halifax, NS",
    highlights: [
      "Prototyped a Retrieval-Augmented Generation (RAG) pipeline with Azure Cognitive Search and OpenAI models that answers questions from complex datasets.",
      "Tuned its embedding models and retrieval, raising answer accuracy from 80% to 95% across 25+ benchmark tests.",
      "Built an AI lease document reader that cut search time from minutes to under 10 seconds.",
    ],
    technologies: ["Python", "RAG", "OpenAI API", "Azure Cognitive Search", "Azure Form Recognizer", "Azure Functions"]
  },
  {
    company: "Avanade",
    position: "Software Engineer Intern",
    duration: "May 2023 - Aug 2023",
    location: "Halifax, NS",
    highlights: [
      "Automated deployments, taking them from 2 hours to under 15 minutes with a 99.5% success rate.",
      "Managed the Azure compute, storage and networking behind 5,000+ legal documents a day, increasing scalability by 35% at 99.8% uptime.",
    ],
    technologies: ["Azure", "Kubernetes", "Docker", "Terraform", "PowerShell"]
  }
];


// Import projects from the new organized structure
import { projects } from './projects';

// Re-export projects for backward compatibility
export { projects };
