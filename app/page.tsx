export const dynamic = 'force-dynamic'
import { getTrending, getMovies, getShows } from '@/lib/tmdb'
import Hero from '@/components/Hero'
import MediaRow from '@/components/MediaRow'

export default async function HomePage() {
  const [trending, popularMovies, topRatedMovies, popularShows, topRatedShows] = await Promise.all([
    getTrending('all', 'week'),
    getMovies('popular'),
    getMovies('top_rated'),
    getShows('popular'),
    getShows('top_rated'),
  ])

  const hero = trending.results?.[0]

  return (
    <div>
      {hero && <Hero item={hero} />}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-10">
        <MediaRow title="Trending This Week" items={trending.results?.slice(1, 13)} />
        <MediaRow title="Popular Movies" items={popularMovies.results?.slice(0, 12)} mediaType="movie" />
        <MediaRow title="Top Rated Movies" items={topRatedMovies.results?.slice(0, 12)} mediaType="movie" />
        <MediaRow title="Popular Series" items={popularShows.results?.slice(0, 12)} mediaType="tv" />
        <MediaRow title="Top Rated Series" items={topRatedShows.results?.slice(0, 12)} mediaType="tv" />
      </div>
    </div>
  )
}
