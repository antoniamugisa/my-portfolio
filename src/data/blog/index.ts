// Main blog data aggregator
import { BlogPost } from './types';
import { firstPosts } from './posts/first-post';
import { secondPosts } from './posts/2nd-post';
import { aiWorldPost } from './posts/3rd-post';

// All posts, newest first
export const blogPosts: BlogPost[] = [
  ...firstPosts,
  ...secondPosts,
  ...aiWorldPost
].sort((a, b) => b.date.localeCompare(a.date));

// Export types
export type { BlogPost } from './types';
