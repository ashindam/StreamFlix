import type { Ratings } from '@/types'

interface Props {
  ratings: Ratings | null
  tmdbRating?: number
}

export default function RatingBadge({ ratings, tmdbRating }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {tmdbRating !== undefined && (
        <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-2">
          <span className="text-lg">⭐</span>
          <div>
            <div className="text-xs text-zinc-400 leading-none mb-0.5">TMDB</div>
            <div className="text-sm font-bold text-yellow-400">{tmdbRating.toFixed(1)}/10</div>
          </div>
        </div>
      )}

      {ratings?.imdbRating && ratings.imdbRating !== 'N/A' && (
        <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-2">
          <span className="text-lg font-bold text-yellow-400">IMDb</span>
          <div>
            <div className="text-xs text-zinc-400 leading-none mb-0.5">Rating</div>
            <div className="text-sm font-bold text-white">{ratings.imdbRating}/10</div>
          </div>
        </div>
      )}

      {ratings?.rottenTomatoesRating && ratings.rottenTomatoesRating !== 'N/A' && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2">
          <span className="text-lg">🍅</span>
          <div>
            <div className="text-xs text-zinc-400 leading-none mb-0.5">Rotten Tomatoes</div>
            <div className="text-sm font-bold text-red-400">{ratings.rottenTomatoesRating}</div>
          </div>
        </div>
      )}
    </div>
  )
}
