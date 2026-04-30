import { redirect } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Bookmark, Star } from 'lucide-react'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import type { WatchlistItem } from '@/types'
import WatchlistRemoveButton from './RemoveButton'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Watchlist — StreamFlix' }

export default async function WatchlistPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: items } = await supabase
    .from('watchlist')
    .select('*')
    .eq('user_id', user.id)
    .order('added_at', { ascending: false })

  const watchlist: WatchlistItem[] = items ?? []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-12">
      <div className="flex items-center gap-3 mb-8">
        <Bookmark className="w-7 h-7 text-accent" />
        <h1 className="text-3xl font-bold">My Watchlist</h1>
        <span className="ml-2 px-3 py-1 bg-accent/20 text-accent text-sm rounded-full">{watchlist.length}</span>
      </div>

      {watchlist.length === 0 ? (
        <div className="text-center py-24 text-zinc-500">
          <Bookmark className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p className="text-xl font-medium text-zinc-400">Your watchlist is empty</p>
          <p className="text-sm mt-2 mb-6">Save movies and series to watch later</p>
          <div className="flex items-center justify-center gap-3">
            <Link href="/movies" className="px-5 py-2.5 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent-hover transition-colors">
              Browse Movies
            </Link>
            <Link href="/series" className="px-5 py-2.5 bg-surface text-zinc-300 rounded-xl text-sm font-medium hover:bg-border transition-colors border border-border">
              Browse Series
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {watchlist.map(item => (
            <div key={item.id} className="group relative flex flex-col rounded-xl overflow-hidden bg-card hover:scale-105 transition-all duration-300">
              <Link href={`/${item.media_type === 'movie' ? 'movies' : 'series'}/${item.tmdb_id}`}>
                <div className="relative aspect-[2/3] bg-surface">
                  {item.poster_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w342${item.poster_path}`}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-600 text-2xl font-bold">{item.title[0]}</div>
                  )}
                  <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 rounded-full px-2 py-0.5">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    <span className="text-xs font-semibold">{item.vote_average?.toFixed(1)}</span>
                  </div>
                  <div className="absolute top-2 right-2 px-2 py-0.5 bg-accent/80 rounded-full text-xs text-white">
                    {item.media_type === 'movie' ? 'Movie' : 'Series'}
                  </div>
                </div>
              </Link>
              <div className="p-2 flex items-start justify-between gap-1">
                <p className="text-xs font-semibold text-white truncate flex-1">{item.title}</p>
                <WatchlistRemoveButton id={item.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
