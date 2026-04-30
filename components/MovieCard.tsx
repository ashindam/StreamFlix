'use client'
import Image from 'next/image'
import Link from 'next/link'
import { Star, Plus, Check, Play, Heart } from 'lucide-react'
import { useState } from 'react'
import { useUserData } from '@/contexts/UserDataContext'
import type { Movie, TVShow } from '@/types'

const getTitle = (item: Movie | TVShow) => 'title' in item ? item.title : item.name
const getYear = (item: Movie | TVShow) => {
  const d = 'release_date' in item ? item.release_date : item.first_air_date
  return d ? new Date(d).getFullYear() : ''
}
const getMediaType = (item: Movie | TVShow, fallback?: 'movie' | 'tv'): 'movie' | 'tv' => {
  if (fallback) return fallback
  if ('media_type' in item && item.media_type) return item.media_type as 'movie' | 'tv'
  return 'title' in item ? 'movie' : 'tv'
}

interface Props {
  item: Movie | TVShow
  mediaType?: 'movie' | 'tv'
}

export default function MovieCard({ item, mediaType }: Props) {
  const [inWatchlist, setInWatchlist] = useState(false)
  const { ratings, favorites } = useUserData()
  const type = getMediaType(item, mediaType)
  const title = getTitle(item)
  const year = getYear(item)
  const poster = item.poster_path ? `https://image.tmdb.org/t/p/w342${item.poster_path}` : null
  const key = `${item.id}-${type}`
  const userRating = ratings[key]
  const isFavorite = favorites.has(key)

  return (
    <Link
      href={`/${type === 'movie' ? 'movies' : 'series'}/${item.id}`}
      className="group relative flex-shrink-0 w-36 sm:w-44 rounded-xl overflow-hidden bg-card hover:scale-105 transition-all duration-300 hover:shadow-2xl hover:shadow-black/60"
    >
      <div className="relative aspect-[2/3] bg-surface">
        {poster ? (
          <Image src={poster} alt={title} fill sizes="(max-width: 640px) 144px, 176px" className="object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-600">
            <Play className="w-10 h-10" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30">
            <Play className="w-5 h-5 text-white ml-0.5" fill="white" />
          </div>
        </div>

        <button
          onClick={(e) => { e.preventDefault(); setInWatchlist(!inWatchlist) }}
          className="absolute top-2 right-2 w-7 h-7 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-accent"
        >
          {inWatchlist ? <Check className="w-3.5 h-3.5 text-white" /> : <Plus className="w-3.5 h-3.5 text-white" />}
        </button>

        {/* TMDB rating */}
        <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-full px-2 py-0.5">
          <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
          <span className="text-xs font-semibold text-white">{item.vote_average.toFixed(1)}</span>
        </div>

        {/* Favorite heart */}
        {isFavorite && (
          <div className="absolute bottom-2 right-2 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center">
            <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" />
          </div>
        )}

        {/* User's own rating */}
        {userRating && (
          <div className="absolute bottom-2 left-2 flex items-center gap-0.5 bg-black/70 backdrop-blur-sm rounded-full px-2 py-0.5">
            <Star className="w-3 h-3 text-accent fill-accent" />
            <span className="text-xs font-bold text-accent">{userRating}/5</span>
          </div>
        )}
      </div>

      <div className="p-2">
        <p className="text-xs font-semibold text-white truncate">{title}</p>
        <p className="text-xs text-zinc-500 mt-0.5">{year}</p>
      </div>
    </Link>
  )
}
