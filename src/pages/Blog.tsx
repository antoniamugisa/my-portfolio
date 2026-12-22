import React from 'react';
import { Link } from 'react-router-dom';
import { blogPosts } from '@/data/blog';
import { playSound } from '@/lib/sounds';

const Blog = () => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).toUpperCase();
  };

  return (
    <div className="bg-background pt-20 md:pt-24 flex flex-col">
      <div className="mx-auto w-full max-w-5xl px-6 md:px-6 flex-grow">
        <section className="pt-8 md:pt-12 text-[15px] md:text-base leading-relaxed">
          <p className="mb-6 max-w-2xl text-foreground/70">
            My thoughts on tech, life, and everything in between.
          </p>
          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            {blogPosts.map((post, index) => (
              <div key={post.id} className="py-px">
                <Link to={`/blog/${post.id}`} onClick={() => playSound('essay')}>
                  <div
                    className="group relative h-64 md:h-72 rounded-lg overflow-hidden cursor-pointer transition-transform duration-300 hover:scale-[1.02]"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="absolute inset-0">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="eager"
                        decoding="async"
                        fetchPriority={index < 2 ? 'high' : 'auto'}
                        width={800}
                        height={450}
                      />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors duration-300" />
                    </div>

                    <div className="absolute inset-0 p-4 md:p-6 flex flex-col justify-between pb-5 md:pb-6">
                      <div className="flex justify-end">
                        <div className="flex flex-wrap gap-2">
                          {post.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-xs font-medium border border-white/30"
                            >
                              {tag}
                            </span>
                          ))}
                          {post.tags.length > 2 && (
                            <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-xs font-medium border border-white/30">
                              +{post.tags.length - 2}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2.5 pb-3">
                        <div className="text-white/90 text-[15px] md:text-base font-normal">
                          {formatDate(post.date)}
                        </div>

                        <h3
                          className="text-[15px] md:text-base font-normal text-white leading-[1.5]"
                          style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxHeight: 'calc(1.5em * 2 + 0.25em)',
                            marginBottom: '6px',
                            paddingBottom: '2px',
                          }}
                        >
                          {post.title}
                        </h3>

                        <p
                          className="text-white/90 text-[15px] md:text-base font-normal leading-[1.6] line-clamp-3 md:line-clamp-2 pb-1"
                          dangerouslySetInnerHTML={{ __html: post.description }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>

        </section>
      </div>
    </div>
  );
};

export default Blog;
