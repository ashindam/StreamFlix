'use client'
import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Search, Loader2, X } from 'lucide-react'
import MovieCard from '@/components/MovieCard'

interface SearchResult {
  id: number
  title?: string
  name?: string
  media_type: 'movie' | 'tv' | 'person'
  poster_path: string | null
  backdrop_path: string | null
  vote_average: number
  release_date?: string
  first_air_date?: string
  genre_ids: number[]
  overview: string
}

export default function SearchContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const debounceRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    const q = searchParams.get('q') ?? ''
    setQuery(q)
    if (q) search(q)
  }, [searchParams])

  const search = async (q: string) => {
    if (!q.trim()) { setResults([]); return }
    setLoading(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      setResults((data.results ?? []).filter((r: SearchResult) => r.media_type !== 'person'))
    } catch {
      setResults([])
    }
    setLoading(false)
  }

  const handleInput = (val: string) => {
    setQuery(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const params = new URLSearchParams()
      if (val.trim()) params.set('q', val.trim())
      router.replace(`/search?${params.toString()}`)
    }, 400)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-12">
      <h1 className="text-3xl font-bold mb-6">Search</h1>

      <div className="relative max-w-xl mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={e => handleInput(e.target.value)}
          placeholder="Search movies, series…"
          className="w-full bg-surface border border-border rounded-xl py-3 pl-12 pr-10 text-white placeholder-zinc-500 focus:outline-none focus:border-accent transition-colors"
          autoFocus
        />
        {query && (
          <button onClick={() => handleInput('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {loading && (
        <div className="flex items-center gap-3 text-zinc-400 py-8">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Searching…</span>
        </div>
      )}

      {!loading && query && results.length === 0 && (
        <div className="text-center py-16 text-zinc-500">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No results for "{query}"</p>
          <p className="text-sm mt-1">Try a different title or check the spelling</p>
        </div>
      )}

      {!loading && !query && (
        <div className="text-center py-16 text-zinc-500">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>Start typing to search for movies and series</p>
        </div>
      )}

      {results.length > 0 && (
        <>
          <p className="text-sm text-zinc-500 mb-4">{results.length} results for "{query}"</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {results.map(item => (
              <MovieCard
                key={`${item.media_type}-${item.id}`}
                item={item as any}
                mediaType={item.media_type as 'movie' | 'tv'}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
