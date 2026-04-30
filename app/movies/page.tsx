import { Suspense } from 'react'
import { getMovies, getMovieGenres, discoverMovies } from '@/lib/tmdb'
import MovieCard from '@/components/MovieCard'
import GenreFilter from '@/components/GenreFilter'
import type { Genre } from '@/types'

interface PageProps {
  searchParams: Promise<{ genre?: string; page?: string }>
}

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Movies — StreamFlix' }

async function MovieGrid({ genreId, page }: { genreId?: string; page: string }) {
  const data = genreId
    ? await discoverMovies(genreId, page)
    : await getMovies('popular', page)

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {data.results?.map((movie: { id: number }) => (
        <MovieCard key={movie.id} item={movie as any} mediaType="movie" />
      ))}
    </div>
  )
}

export default async function MoviesPage({ searchParams }: PageProps) {
  const params = await searchParams
  const [genreData] = await Promise.all([getMovieGenres()])
  const genres: Genre[] = genreData.genres ?? []
  const activeGenreId = params.genre ? parseInt(params.genre) : undefined
  const page = params.page ?? '1'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-12">
      <h1 className="text-3xl font-bold mb-6">Movies</h1>

      <Suspense fallback={null}>
        <div className="mb-6">
          <GenreFilter genres={genres} activeGenreId={activeGenreId} />
        </div>
      </Suspense>

      <Suspense
        fallback={
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 18 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-surface rounded-xl animate-pulse" />
            ))}
          </div>
        }
      >
        <MovieGrid genreId={params.genre} page={page} />
      </Suspense>
    </div>
  )
}
