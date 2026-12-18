import Link from "next/link";
import { EyeIcon } from "lucide-react";
import SearchForm from "../../components/SearchForm";
import { STARTUPS_QUERY } from "@/sanity/lib/queries";
import StartupCard, { StartupTypeCard } from "@/components/StartupCard";
import { sanityFetch, SanityLive } from "@/sanity/lib/live";

export default async function Home({ searchParams }: { searchParams: Promise<{ query?: string }> }) {
  const query = (await searchParams).query;
  const params = { search: query || null }; // search bar
  const { data } = await sanityFetch({ query: STARTUPS_QUERY, params });
  const posts = (data ?? []) as StartupTypeCard[];

  // Most-viewed pitches for the "Trending now" board.
  const trending = [...posts].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 3);

  // One chip per category (case-insensitive), in the order they first appear.
  const seen = new Set<string>();
  const categories = posts
    .map((post) => post.category?.trim())
    .filter((category): category is string => {
      if (!category || seen.has(category.toLowerCase())) return false;
      seen.add(category.toLowerCase());
      return true;
    })
    .slice(0, 8);

  return (
    <>
      <section className="home-hero">
        <div className="home-hero_inner">
          <div>
            <h1 className="home-title">
              <span className="home-line home-line-1" style={{ "--i": 0 } as React.CSSProperties}>
                Pitch it.
              </span>
              <span className="home-line home-line-2" style={{ "--i": 1 } as React.CSSProperties}>
                Get seen.
              </span>
              <span className="home-line home-line-3" style={{ "--i": 2 } as React.CSSProperties}>
                Grow it.
              </span>
            </h1>

            <p className="home-lede">
              Post your startup idea, share the story behind it, and see how many people read it.
            </p>

            <SearchForm query={query} />

            {categories.length > 0 && (
              <ul className="home-chips" aria-label="Browse by category">
                {categories.map((category) => (
                  <li key={category}>
                    <Link href={`/?query=${encodeURIComponent(category.toLowerCase())}`} className="home-chip">
                      {category}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside className="home-board" aria-labelledby="trending-title">
            <h2 id="trending-title" className="font-display text-2xl font-bold text-ink">
              Trending now
            </h2>
            <p className="mt-1 text-sm text-ink/60">The most-viewed pitches right now.</p>

            {trending.length > 0 ? (
              <ol className="mt-4 flex flex-col">
                {trending.map((post, index) => (
                  <li key={post._id}>
                    <Link href={`/startup/${post._id}`} className="home-board_row">
                      <span className="home-rank">{index + 1}</span>
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink line-clamp-1">{post.title}</span>
                        <span className="block text-sm text-ink/60 line-clamp-1">
                          {post.author?.name || "Unknown author"}
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 text-sm text-ink/70">
                        <EyeIcon className="size-4" aria-hidden="true" />
                        {post.views ?? 0}
                        <span className="sr-only"> views</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="mt-6">
                <p className="text-ink/75">Nothing is trending yet.</p>
                <Link
                  href="/startup/create"
                  className="mt-3 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-ink border-2 border-ink"
                >
                  Post the first pitch
                </Link>
              </div>
            )}
          </aside>
        </div>
      </section>

      <section className="home-section" aria-labelledby="latest-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="latest-title" className="font-display text-3xl font-bold text-ink">
            {query ? `Results for “${query}”` : "Latest pitches"}
          </h2>
          <p className="text-ink/60">
            {posts.length} {posts.length === 1 ? "pitch" : "pitches"}
          </p>
        </div>

        {posts.length > 0 ? (
          <ul className="mt-8 card_grid">
            {posts.map((post) => (
              <StartupCard key={post._id} post={post} />
            ))}
          </ul>
        ) : (
          <div className="mt-8 home-empty">
            <p className="font-display text-2xl font-bold text-ink">
              {query ? `Nothing matches “${query}”` : "No pitches yet"}
            </p>
            <p className="mt-2 text-ink/70">
              {query ? "Try another word, or clear the search." : "Be the first to post one."}
            </p>
            <Link
              href={query ? "/" : "/startup/create"}
              className="mt-5 inline-flex rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary hover:text-ink transition-colors"
            >
              {query ? "Clear search" : "Post a pitch"}
            </Link>
          </div>
        )}
      </section>
      <SanityLive />
    </>
  );
}
