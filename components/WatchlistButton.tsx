'use client'
import { useState, useEffect } from 'react'
import { BookmarkPlus, BookmarkCheck, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

interface Props {
  tmdbId: number
  mediaType: 'movie' | 'tv'
  title: string
  posterPath: string | null
  voteAverage: number
}

export default function WatchlistButton({ tmdbId, mediaType, title, posterPath, voteAverage }: Props) {
  const [inWatchlist, setInWatchlist] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setChecking(false); return }
      const { data } = await supabase
        .from('watchlist')
        .select('id')
        .eq('user_id', user.id)
        .eq('tmdb_id', tmdbId)
        .eq('media_type', mediaType)
        .maybeSingle()
      setInWatchlist(!!data)
      setChecking(false)
    }
    check()
  }, [tmdbId, mediaType])

  const toggle = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    setLoading(true)
    if (inWatchlist) {
      await supabase.from('watchlist').delete()
        .eq('user_id', user.id).eq('tmdb_id', tmdbId).eq('media_type', mediaType)
      setInWatchlist(false)
    } else {
      await supabase.from('watchlist').insert({
        user_id: user.id,
        tmdb_id: tmdbId,
        media_type: mediaType,
        title,
        poster_path: posterPath,
        vote_average: voteAverage,
      })
      setInWatchlist(true)
    }
    setLoading(false)
  }

  if (checking) return null

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all ${
        inWatchlist
          ? 'bg-accent text-white hover:bg-accent-hover'
          : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
      }`}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : inWatchlist ? (
        <BookmarkCheck className="w-4 h-4" />
      ) : (
        <BookmarkPlus className="w-4 h-4" />
      )}
      {inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
    </button>
  )
}
