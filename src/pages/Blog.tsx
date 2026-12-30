import { Link } from 'react-router-dom';
import { ListPage } from '@/components/ListPage';
import { YearFilter } from '@/components/YearFilter';
import { blogPosts, type BlogPost } from '@/data/blog';
import { useYearFilter } from '@/hooks/use-year-filter';
import { playSound } from '@/lib/sounds';

const formatDay = (date: string) =>
  new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Posts arrive newest first, so the years come out newest first too. */
const byYear = (posts: BlogPost[]) => posts.reduce<{ year: string; posts: BlogPost[] }[]>((groups, post) => {
  const year = post.date.slice(0, 4);
  const current = groups[groups.length - 1];
  if (current?.year === year) current.posts.push(post);
  else groups.push({ year, posts: [post] });
  return groups;
}, []);

const PostRow = ({ post }: { post: BlogPost }) => (
  <li>
    <Link
      to={`/blog/${post.id}`}
      onClick={() => playSound('essay')}
      className="group -mx-3 flex items-start gap-4 rounded-xl px-3 py-3 outline-none transition-colors duration-200 hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring sm:gap-6"
    >
      <div className="min-w-0 flex-1">
        <h3 className="font-normal text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors group-hover:decoration-foreground">{post.title}</h3>
        <time dateTime={post.date} className="mt-1 block text-sm text-foreground/65 sm:hidden">
          {formatDay(post.date)}
        </time>
      </div>
      <time dateTime={post.date} className="hidden shrink-0 tabular-nums text-foreground/65 sm:block">
        {formatDay(post.date)}
      </time>
    </Link>
  </li>
);

const Blog = () => {
  const { shown, filter } = useYearFilter(blogPosts, (post) => [Number(post.date.slice(0, 4))]);

  return (
    <ListPage intro="My thoughts on tech, life, and everything in between.">
      <YearFilter {...filter} />
      {byYear(shown).map(({ year, posts }) => (
        <section
          key={year}
          aria-labelledby={`posts-${year}`}
          className="border-t border-border py-4 first-of-type:border-t-0 md:grid md:grid-cols-[6rem_1fr]"
        >
          <h2 id={`posts-${year}`} className="pt-2 font-normal tabular-nums text-foreground/65 md:pt-3">
            {year}
          </h2>
          <ul>
            {posts.map((post) => (
              <PostRow key={post.id} post={post} />
            ))}
          </ul>
        </section>
      ))}
    </ListPage>
  );
};

export default Blog;
