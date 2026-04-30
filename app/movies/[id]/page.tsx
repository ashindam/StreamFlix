export const dynamic = 'force-dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Clock, Calendar } from 'lucide-react'
import { getMovieDetails, getExternalIds, pickTrailer } from '@/lib/tmdb'
import { getRatings } from '@/lib/omdb'
import VideoPlayer from '@/components/VideoPlayer'
import WatchlistButton from '@/components/WatchlistButton'
import RatingBadge from '@/components/RatingBadge'
import AIRecommendations from '@/components/AIRecommendations'
import MovieCard from '@/components/MovieCard'
import StarRating from '@/components/StarRating'
import FavoriteButton from '@/components/FavoriteButton'
import type { MovieDetails } from '@/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps) {
  try {
    const { id } = await params
    const movie: MovieDetails = await getMovieDetails(parseInt(id))
    return { title: `${movie.title} — StreamFlix` }
  } catch {
    return { title: 'Movie — StreamFlix' }
  }
}

export default async function MovieDetailPage({ params }: PageProps) {
  const { id } = await params
  let movie: MovieDetails
  try {
    movie = await getMovieDetails(parseInt(id))
  } catch {
    notFound()
  }

  const externalIds = await getExternalIds(movie.id, 'movie').catch(() => ({ imdb_id: null }))
  const imdbId = movie.imdb_id ?? externalIds?.imdb_id
  const ratings = imdbId ? await getRatings(imdbId) : null

  const trailerKey = pickTrailer(movie.videos)
  const backdrop = movie.backdrop_path ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}` : null
  const poster = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null

  return (
    <div className="min-h-screen">
      {backdrop && (
        <div className="relative h-72 w-full overflow-hidden">
          <Image src={backdrop} alt={movie.title} fill priority className="object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-bg" />
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 mt-4">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-shrink-0 flex flex-col gap-4 lg:w-56">
            {poster && (
              <Image src={poster} alt={movie.title} width={224} height={336} className="rounded-2xl shadow-2xl w-full max-w-[200px] mx-auto lg:mx-0" />
            )}

            <WatchlistButton
              tmdbId={movie.id}
              mediaType="movie"
              title={movie.title}
              posterPath={movie.poster_path}
              voteAverage={movie.vote_average}
            />
            <FavoriteButton
              tmdbId={movie.id}
              mediaType="movie"
              title={movie.title}
              posterPath={movie.poster_path}
              voteAverage={movie.vote_average}
            />

            <div className="flex flex-col gap-2 text-sm">
              {movie.runtime > 0 && (
                <div className="flex items-center gap-2 text-zinc-400">
                  <Clock className="w-4 h-4" />
                  <span>{Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m</span>
                </div>
              )}
              {movie.release_date && (
                <div className="flex items-center gap-2 text-zinc-400">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(movie.release_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
              )}
            </div>

            {movie.genres?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {movie.genres.map(g => (
                  <Link key={g.id} href={`/movies?genre=${g.id}`} className="px-3 py-1 bg-surface hover:bg-accent/20 hover:text-accent text-zinc-400 text-xs rounded-full border border-border transition-colors">
                    {g.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">{movie.title}</h1>
              {movie.tagline && <p className="text-zinc-400 italic mt-1">{movie.tagline}</p>}
            </div>

            <RatingBadge ratings={ratings} tmdbRating={movie.vote_average} />

            <StarRating tmdbId={movie.id} mediaType="movie" title={movie.title} />

            <p className="text-zinc-300 leading-relaxed">{movie.overview}</p>

            <VideoPlayer trailerKey={trailerKey} title={movie.title} />

            {movie.credits?.cast?.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">Top Cast</h3>
                <div className="flex gap-3 overflow-x-auto pb-2 scroll-row">
                  {movie.credits.cast.slice(0, 10).map(c => (
                    <div key={c.id} className="flex-shrink-0 text-center w-20">
                      <div className="w-16 h-16 mx-auto rounded-full bg-surface overflow-hidden mb-2">
                        {c.profile_path && (
                          <Image src={`https://image.tmdb.org/t/p/w185${c.profile_path}`} alt={c.name} width={64} height={64} className="object-cover w-full h-full" />
                        )}
                      </div>
                      <p className="text-xs font-medium text-white truncate">{c.name}</p>
                      <p className="text-xs text-zinc-500 truncate">{c.character}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <AIRecommendations
              tmdbId={movie.id}
              mediaType="movie"
              title={movie.title}
              genres={movie.genres?.map(g => g.name) ?? []}
              overview={movie.overview ?? ''}
            />

            {movie.similar?.results?.length > 0 && (
              <div>
                <h3 className="font-semibold mb-4">Similar Movies</h3>
                <div className="scroll-row">
                  {movie.similar.results.slice(0, 10).map((m: { id: number }) => (
                    <MovieCard key={m.id} item={m as any} mediaType="movie" />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
