'use client'
import { useState, useEffect } from 'react'
import { Heart, Loader2, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useUserData } from '@/contexts/UserDataContext'

interface Props {
  tmdbId: number
  mediaType: 'movie' | 'tv'
  title: string
  posterPath: string | null
  voteAverage: number
}

export default function FavoriteButton({ tmdbId, mediaType, title, posterPath, voteAverage }: Props) {
  const [isFavorite, setIsFavorite] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { refreshFavorites } = useUserData()
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setChecking(false); return }
      const { data, error } = await supabase
        .from('favorites')
        .select('id')
        .eq('user_id', user.id)
        .eq('tmdb_id', tmdbId)
        .eq('media_type', mediaType)
        .maybeSingle()
      if (error) console.error('Favorites check error:', error.message)
      setIsFavorite(!!data)
      setChecking(false)
    }
    check()
  }, [tmdbId, mediaType])

  const toggle = async () => {
    setError(null)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    setLoading(true)

    if (isFavorite) {
      const { error: deleteError } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('tmdb_id', tmdbId)
        .eq('media_type', mediaType)

      if (deleteError) {
        setError(deleteError.message)
      } else {
        setIsFavorite(false)
        await refreshFavorites()
      }
    } else {
      const { error: insertError } = await supabase
        .from('favorites')
        .insert({
          user_id: user.id,
          tmdb_id: tmdbId,
          media_type: mediaType,
          title,
          poster_path: posterPath,
          vote_average: voteAverage,
        })

      if (insertError) {
        setError(insertError.message)
        console.error('Favorites insert error:', insertError)
      } else {
        setIsFavorite(true)
        await refreshFavorites()
      }
    }

    setLoading(false)
  }

  if (checking) return null

  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={toggle}
        disabled={loading}
        className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all ${
          isFavorite
            ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30'
            : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
        }`}
      >
        {loading
          ? <Loader2 className="w-4 h-4 animate-spin" />
          : <Heart className={`w-4 h-4 ${isFavorite ? 'fill-red-400' : ''}`} />
        }
        {isFavorite ? 'Favourited' : 'Add to Favourites'}
      </button>

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-red-400 px-1">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
