'use client'
import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase'

interface UserDataContextType {
  ratings: Record<string, number>
  favorites: Set<string>
  refreshRatings: () => Promise<void>
  refreshFavorites: () => Promise<void>
}

const UserDataContext = createContext<UserDataContextType>({
  ratings: {},
  favorites: new Set(),
  refreshRatings: async () => {},
  refreshFavorites: async () => {},
})

export const useUserData = () => useContext(UserDataContext)

export function UserDataProvider({ children }: { children: React.ReactNode }) {
  const [ratings, setRatings] = useState<Record<string, number>>({})
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const supabase = createClient()

  const refreshRatings = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setRatings({}); return }
    const { data } = await supabase.from('user_ratings').select('tmdb_id, media_type, rating').eq('user_id', user.id)
    if (data) {
      const map: Record<string, number> = {}
      data.forEach((r: { tmdb_id: number; media_type: string; rating: number }) => {
        map[`${r.tmdb_id}-${r.media_type}`] = r.rating
      })
      setRatings(map)
    }
  }, [])

  const refreshFavorites = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setFavorites(new Set()); return }
    const { data } = await supabase.from('favorites').select('tmdb_id, media_type').eq('user_id', user.id)
    if (data) {
      setFavorites(new Set(data.map((f: { tmdb_id: number; media_type: string }) => `${f.tmdb_id}-${f.media_type}`)))
    }
  }, [])

  useEffect(() => {
    refreshRatings()
    refreshFavorites()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        refreshRatings()
        refreshFavorites()
      } else if (event === 'SIGNED_OUT') {
        setRatings({})
        setFavorites(new Set())
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  return (
    <UserDataContext.Provider value={{ ratings, favorites, refreshRatings, refreshFavorites }}>
      {children}
    </UserDataContext.Provider>
  )
}
