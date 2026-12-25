import React, { useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Clock, Share2, User } from 'lucide-react';
import { blogPosts } from '@/data/blog';
import { useToast } from '@/hooks/use-toast';
import { pageTitle } from '@/lib/pageMeta';
import ReactMarkdown, { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import LinkPreview from '@/components/LinkPreview';
import { TableOfContents, TableOfContentsCompact } from '@/components/case-study/TableOfContents';

// Define a type for code block props
type CodeRendererProps = {
  inline?: boolean;
  className?: string;
  children: React.ReactNode[];
};

type HeadingNode = { value?: string; children?: unknown[] };

const headingText = (node?: HeadingNode): string =>
  node?.value ?? (node?.children ?? []).map((child) => headingText(child as HeadingNode)).join('');

/** "What Comes Next?" -> "what-comes-next", so the "On this page" menu can link to the heading. */
const headingId = (node?: HeadingNode) =>
  headingText(node)
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// Typed markdown components
const markdownComponents: Components = {
  // Code blocks & inline code
  code({ inline, className, children, ...props }: CodeRendererProps) {
    // Cast props for TypeScript
    const codeProps = props as React.HTMLAttributes<HTMLElement>;
    if (inline) {
      return (
        <code className="bg-muted/50 px-1 rounded text-sm font-mono" {...codeProps}>
          {children}
        </code>
      );
    }
    return (
      <pre className="bg-muted p-4 rounded-lg my-4 overflow-x-auto">
        <code className={className} {...codeProps}>
          {children}
        </code>
      </pre>
    );
  },
  // Paragraphs
  p({ children, ...props }) {
    return (
      <p className="mb-4 font-normal text-[15px] md:text-base text-foreground/70 leading-relaxed" {...props}>
        {children}
      </p>
    );
  },
  // Headings
  h1({ children, ...props }) {
    return (
      <h1 className="mt-8 mb-4 font-normal text-[15px] md:text-base text-foreground leading-relaxed" {...props}>
        {children}
      </h1>
    );
  },
  h2({ children, node, ...props }) {
    return (
      <h2
        id={headingId(node)}
        data-toc="2"
        className="mt-12 mb-4 scroll-mt-28 text-lg md:text-xl font-normal text-foreground leading-snug"
        {...props}
      >
        {children}
      </h2>
    );
  },
  h3({ children, node, ...props }) {
    return (
      <h3
        id={headingId(node)}
        data-toc="3"
        className="mt-8 mb-3 scroll-mt-28 text-[15px] md:text-base font-medium text-foreground leading-snug"
        {...props}
      >
        {children}
      </h3>
    );
  },
  li({ children, ...props }) {
    return (
      <li className="ml-6 mb-2 list-disc font-normal text-[15px] md:text-base text-foreground/70 leading-relaxed" {...props}>
        {children}
      </li>
    );
  },
  // Iframes — if `allow` lists fullscreen, omit allowFullScreen (React: allow takes precedence)
  iframe({ allowFullScreen, allow, ...props }) {
    const allowStr = typeof allow === 'string' ? allow : '';
    const fullscreenInAllow = /\bfullscreen\b/i.test(allowStr);
    return (
      <div className="my-6 rounded-lg overflow-hidden">
        <iframe
          className="w-full"
          {...props}
          {...(allow !== undefined ? { allow } : {})}
          {...(fullscreenInAllow ? {} : allowFullScreen !== undefined ? { allowFullScreen } : {})}
        />
      </div>
    );
  },
  // Links with preview
  a({ href, children, node, ...props }) {
    // Raw HTML links in the markdown (via rehype-raw) carry their href on the parsed node
    const nodeHref = node?.properties?.href;
    const linkHref = href || (typeof nodeHref === 'string' ? nodeHref : undefined);
    if (!linkHref) return <a {...props}>{children}</a>;
    
    // Only show preview for external links
    const isExternal = linkHref.startsWith('http://') || linkHref.startsWith('https://');
    
    if (isExternal) {
      return <LinkPreview href={linkHref}>{children}</LinkPreview>;
    }
    
    return (
      <a href={linkHref} className="text-primary underline underline-offset-2 hover:text-primary/80 transition-colors" {...props}>
        {children}
      </a>
    );
  },
};

const BlogPost: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const bodyRef = useRef<HTMLDivElement>(null);

  const post = blogPosts.find((p) => p.id === id);

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  // Format date
  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).toUpperCase();

  // Share functionality
  const handleShare = async () => {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.description,
          url,
        });
      } catch {
        // the reader closed the share sheet; nothing to do
      }
    } else {
      try {
        await navigator.clipboard.writeText(url);
        toast({
          title: 'Link copied!',
          description: 'The blog post link has been copied to your clipboard.',
        });
      } catch {
        // clipboard access was blocked; the page still works without the copy
      }
    }
  };

  return (
    <div className="bg-background pt-20 md:pt-24">
      <Helmet>
        <title>{pageTitle(post.title)}</title>
      </Helmet>
      {/* The essay stays centred, with its section menu in the left margin on wide screens */}
      <div className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-x-12 px-6 lg:max-w-6xl lg:grid-cols-[minmax(0,1fr)_minmax(0,39rem)_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <TableOfContents containerRef={bodyRef} />
        </aside>

        {/* Article Header */}
        <article className="min-w-0">
          {/* Hero Image */}
          <div className="relative h-[520px] sm:h-[600px] md:h-auto md:aspect-video overflow-hidden rounded-lg mb-8 shadow-card">
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              width={1400}
              height={600}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/30" />
            <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-between">
              {/* Tags */}
              <div className="flex justify-end">
                <div className="flex flex-wrap gap-2">
                  {post.tags.slice(0, 2).map((tag) => (
                    <span key={tag} className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm font-medium border border-white/30">
                      {tag}
                    </span>
                  ))}
                  {post.tags.length > 2 && (
                    <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm font-medium border border-white/30">
                      +{post.tags.length - 2}
                    </span>
                  )}
                </div>
              </div>

              {/* Title & Description */}
              <div className="space-y-3 text-[15px] md:text-base leading-relaxed">
                <div className="text-white/90 font-normal">{formatDate(post.date)}</div>
                <h1 className="text-2xl md:text-3xl font-normal text-white leading-snug">{post.title}</h1>
                <p className="text-white/90 font-normal leading-relaxed max-w-2xl italic">
                  {post.description}
                </p>
              </div>
            </div>
          </div>

          {/* Article Meta */}
          <div className="mb-8 text-[15px] md:text-base">
            <div className="flex items-center justify-between border-b border-border pb-6">
              <div className="flex flex-wrap items-center gap-6 text-foreground/70">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span className="font-normal">{post.author}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span className="font-normal">{post.readTime} min read</span>
                </div>
              </div>

              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </div>

          {/* Article Content */}
          <div ref={bodyRef} className="break-words [&>:last-child]:mb-0 text-[15px] md:text-base">
            <div className="lg:hidden">
              <TableOfContentsCompact containerRef={bodyRef} />
            </div>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={markdownComponents}
            >
              {post.content}
            </ReactMarkdown>
          </div>
        </article>
      </div>
    </div>
  );
};

export default BlogPost;
