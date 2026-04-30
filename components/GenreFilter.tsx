'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import type { Genre } from '@/types'

interface Props {
  genres: Genre[]
  activeGenreId?: number
}

export default function GenreFilter({ genres, activeGenreId }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const setGenre = (id: number | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (id) params.set('genre', id.toString())
    else params.delete('genre')
    params.delete('page')
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <button
        onClick={() => setGenre(null)}
        className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
          !activeGenreId ? 'bg-accent text-white' : 'bg-surface text-zinc-400 hover:text-white hover:bg-border'
        }`}
      >
        All
      </button>
      {genres.map(g => (
        <button
          key={g.id}
          onClick={() => setGenre(g.id)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            activeGenreId === g.id ? 'bg-accent text-white' : 'bg-surface text-zinc-400 hover:text-white hover:bg-border'
          }`}
        >
          {g.name}
        </button>
      ))}
    </div>
  )
}
