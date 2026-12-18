import SearchForm from "../../components/SearchForm";
import { STARTUPS_QUERY } from "@/sanity/lib/queries";
import StartupCard, { StartupTypeCard } from "@/components/StartupCard";
import { sanityFetch, SanityLive } from "@/sanity/lib/live";
import { auth } from "@/auth";


export default async function Home({ searchParams }: { searchParams: Promise<{ query?: string }> }) {
  const query = (await searchParams).query;
  const params = { search: query || null } //search bar 
  const session = await auth
  console.log(session?.id)
  // const posts = await client.fetch(STARTUPS_QUERY)
  const { data: posts } = await sanityFetch({ query: STARTUPS_QUERY, params })


  return (
    <>
      <section className="relative w-full min-h-[630px] flex justify-center items-center flex-col py-10 px-4 sm:px-6 lg:px-8 bg-primary overflow-hidden transition-all duration-700">
        <div className="absolute inset-0 bg-[url('/picture1.jpg')] bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-black/70"></div>

        <div className="relative z-10 flex flex-col items-center justify-center gap-6 w-full transition-all duration-700">
          <h1 className="heading text-center">
            The Ultimate AI Hub{" "}
            <span className="inline-block animate-float">🤖</span>, <br />
            for Startups & Thinkers{" "}
            <span className="inline-block animate-pulse">🚀</span>
          </h1>

          <p className="sub-heading !max-w-3xl text-center mt-2">
            The Ultimate Blogging Platform — Now with AI Blog Assistant{" "}
          </p>

          <SearchForm query={query} />
        </div>
      </section>

      <section className="section_container">
        <p className="text-30-semibold">
          {query ? `Search results for "${query}"` : "All Blogs"}
        </p>
        <ul className="mt-7 card_grid">
          {posts?.length > 0 ? (
            posts.map((post: StartupTypeCard) => (
              <StartupCard key={post?._id} post={post} />
            ))
          ) : (
            <p className="no-results">No blogs found</p>
          )}
        </ul>
      </section>
      <SanityLive />
    </>
  );
}
