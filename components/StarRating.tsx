'use client'
import { useState, useEffect } from 'react'
import { Star, Loader2, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useUserData } from '@/contexts/UserDataContext'

interface Props {
  tmdbId: number
  mediaType: 'movie' | 'tv'
  title: string
}

export default function StarRating({ tmdbId, mediaType, title }: Props) {
  const [rating, setRating] = useState<number>(0)
  const [hovered, setHovered] = useState<number>(0)
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(true)
  const supabase = createClient()
  const router = useRouter()
  const { refreshRatings } = useUserData()

  useEffect(() => {
    const fetchRating = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setChecking(false); return }
      const { data, error } = await supabase
        .from('user_ratings')
        .select('rating')
        .eq('user_id', user.id)
        .eq('tmdb_id', tmdbId)
        .eq('media_type', mediaType)
        .maybeSingle()
      if (error) setError(error.message)
      if (data) setRating(data.rating)
      setChecking(false)
    }
    fetchRating()
  }, [tmdbId, mediaType])

  const handleRate = async (star: number) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    setError(null)
    const prev = rating
    setRating(star) // optimistic update so stars show immediately
    setLoading(true)

    const { error } = await supabase.from('user_ratings').upsert({
      user_id: user.id,
      tmdb_id: tmdbId,
      media_type: mediaType,
      rating: star,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,tmdb_id,media_type' })

    if (error) {
      setRating(prev) // revert on failure
      setError(error.message)
      console.error('Rating error:', error)
    } else {
      setSaved(true)
      await refreshRatings()
      setTimeout(() => setSaved(false), 2000)
    }
    setLoading(false)
  }

  const handleRemove = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setError(null)
    setLoading(true)
    const { error } = await supabase.from('user_ratings').delete()
      .eq('user_id', user.id).eq('tmdb_id', tmdbId).eq('media_type', mediaType)
    if (!error) {
      setRating(0)
      await refreshRatings()
    } else {
      setError(error.message)
    }
    setLoading(false)
  }

  if (checking) return null

  const display = hovered || rating

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <span className="text-sm text-zinc-400 mr-1">Your Rating</span>
        {loading && <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />}
      </div>

      <div
        className="flex items-center gap-1"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            onClick={() => handleRate(star)}
            onMouseEnter={() => setHovered(star)}
            disabled={loading}
            className="transition-transform hover:scale-110 disabled:opacity-50"
          >
            <Star
              className={`w-7 h-7 transition-colors ${
                star <= display
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-zinc-600 hover:text-yellow-400'
              }`}
            />
          </button>
        ))}

        {rating > 0 && (
          <span className="ml-2 text-sm text-yellow-400 font-semibold">{rating}/5</span>
        )}
      </div>

      <div className="flex items-center gap-3 h-5">
        {error && (
          <div className="flex items-center gap-1.5 text-xs text-red-400">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </div>
        )}
        {saved && !error && (
          <span className="text-xs text-green-400 animate-fade-in">Rating saved!</span>
        )}
        {rating > 0 && !saved && !error && (
          <button onClick={handleRemove} className="text-xs text-zinc-500 hover:text-red-400 transition-colors">
            Remove rating
          </button>
        )}
      </div>
    </div>
  )
}
