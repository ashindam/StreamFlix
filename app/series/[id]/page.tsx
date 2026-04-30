export const dynamic = 'force-dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Tv, Calendar, Hash } from 'lucide-react'
import { getTVDetails, getExternalIds, pickTrailer } from '@/lib/tmdb'
import { getRatings } from '@/lib/omdb'
import VideoPlayer from '@/components/VideoPlayer'
import WatchlistButton from '@/components/WatchlistButton'
import RatingBadge from '@/components/RatingBadge'
import AIRecommendations from '@/components/AIRecommendations'
import MovieCard from '@/components/MovieCard'
import StarRating from '@/components/StarRating'
import FavoriteButton from '@/components/FavoriteButton'
import type { TVDetails } from '@/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps) {
  try {
    const { id } = await params
    const show: TVDetails = await getTVDetails(parseInt(id))
    return { title: `${show.name} — StreamFlix` }
  } catch {
    return { title: 'Series — StreamFlix' }
  }
}

export default async function SeriesDetailPage({ params }: PageProps) {
  const { id } = await params
  let show: TVDetails
  try {
    show = await getTVDetails(parseInt(id))
  } catch {
    notFound()
  }

  const imdbId = show.external_ids?.imdb_id
  const ratings = imdbId ? await getRatings(imdbId).catch(() => null) : null
  const trailerKey = pickTrailer(show.videos)
  const backdrop = show.backdrop_path ? `https://image.tmdb.org/t/p/original${show.backdrop_path}` : null
  const poster = show.poster_path ? `https://image.tmdb.org/t/p/w500${show.poster_path}` : null

  return (
    <div className="min-h-screen">
      {backdrop && (
        <div className="relative h-72 w-full overflow-hidden">
          <Image src={backdrop} alt={show.name} fill priority className="object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-bg" />
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 mt-4">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-shrink-0 flex flex-col gap-4 lg:w-56">
            {poster && (
              <Image src={poster} alt={show.name} width={224} height={336} className="rounded-2xl shadow-2xl w-full max-w-[200px] mx-auto lg:mx-0" />
            )}

            <WatchlistButton
              tmdbId={show.id}
              mediaType="tv"
              title={show.name}
              posterPath={show.poster_path}
              voteAverage={show.vote_average}
            />
            <FavoriteButton
              tmdbId={show.id}
              mediaType="tv"
              title={show.name}
              posterPath={show.poster_path}
              voteAverage={show.vote_average}
            />

            <div className="flex flex-col gap-2 text-sm">
              {show.number_of_seasons > 0 && (
                <div className="flex items-center gap-2 text-zinc-400">
                  <Tv className="w-4 h-4" />
                  <span>{show.number_of_seasons} Season{show.number_of_seasons > 1 ? 's' : ''} · {show.number_of_episodes} Episodes</span>
                </div>
              )}
              {show.first_air_date && (
                <div className="flex items-center gap-2 text-zinc-400">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(show.first_air_date).getFullYear()}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-zinc-400">
                <Hash className="w-4 h-4" />
                <span className={`text-xs px-2 py-0.5 rounded-full ${show.status === 'Ended' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                  {show.status}
                </span>
              </div>
            </div>

            {show.genres?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {show.genres.map(g => (
                  <Link key={g.id} href={`/series?genre=${g.id}`} className="px-3 py-1 bg-surface hover:bg-accent/20 hover:text-accent text-zinc-400 text-xs rounded-full border border-border transition-colors">
                    {g.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">{show.name}</h1>
              {show.tagline && <p className="text-zinc-400 italic mt-1">{show.tagline}</p>}
            </div>

            <RatingBadge ratings={ratings} tmdbRating={show.vote_average} />

            <StarRating tmdbId={show.id} mediaType="tv" title={show.name} />

            <p className="text-zinc-300 leading-relaxed">{show.overview}</p>

            <VideoPlayer trailerKey={trailerKey} title={show.name} />

            {show.credits?.cast?.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">Top Cast</h3>
                <div className="flex gap-3 overflow-x-auto pb-2 scroll-row">
                  {show.credits.cast.slice(0, 10).map(c => (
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
              tmdbId={show.id}
              mediaType="tv"
              title={show.name}
              genres={show.genres?.map(g => g.name) ?? []}
              overview={show.overview ?? ''}
            />

            {show.similar?.results?.length > 0 && (
              <div>
                <h3 className="font-semibold mb-4">Similar Shows</h3>
                <div className="scroll-row">
                  {show.similar.results.slice(0, 10).map((s: { id: number }) => (
                    <MovieCard key={s.id} item={s as any} mediaType="tv" />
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
