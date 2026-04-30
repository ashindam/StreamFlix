import Image from 'next/image'
import Link from 'next/link'
import { Play, Info, Star } from 'lucide-react'
import type { Movie, TVShow } from '@/types'

interface Props {
  item: Movie | TVShow
}

const getTitle = (item: Movie | TVShow) => 'title' in item ? item.title : item.name
const getMediaType = (item: Movie | TVShow) => 'title' in item ? 'movies' : 'series'

export default function Hero({ item }: Props) {
  const title = getTitle(item)
  const type = getMediaType(item)
  const backdrop = item.backdrop_path
    ? `https://image.tmdb.org/t/p/original${item.backdrop_path}`
    : null

  return (
    <div className="relative h-[75vh] min-h-[520px] w-full overflow-hidden">
      {backdrop && (
        <Image
          src={backdrop}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-top"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-transparent" />

      <div className="absolute inset-0 flex items-end pb-16 px-6 sm:px-12 max-w-7xl mx-auto">
        <div className="max-w-2xl animate-slide-up">
          <div className="flex items-center gap-2 mb-3">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-yellow-400 text-sm font-semibold">{item.vote_average.toFixed(1)}</span>
            <span className="text-zinc-400 text-sm">· {type === 'movies' ? 'Movie' : 'Series'}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight mb-3">{title}</h1>

          <p className="text-zinc-300 text-sm sm:text-base line-clamp-3 mb-6 max-w-lg">
            {item.overview || 'No description available.'}
          </p>

          <div className="flex items-center gap-3">
            <Link
              href={`/${type}/${item.id}`}
              className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-xl font-semibold hover:bg-zinc-200 transition-colors"
            >
              <Play className="w-5 h-5" fill="black" />
              Watch Now
            </Link>
            <Link
              href={`/${type}/${item.id}`}
              className="flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/20 transition-colors border border-white/10"
            >
              <Info className="w-5 h-5" />
              More Info
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
