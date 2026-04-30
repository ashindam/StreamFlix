'use client'
import { useState } from 'react'
import { Sparkles, Search, Loader2 } from 'lucide-react'
import Link from 'next/link'

interface RecommendedMovie {
  title: string
  reason: string
  genre: string
  year: string
}

interface Props {
  tmdbId: number
  mediaType: 'movie' | 'tv'
  title: string
  genres: string[]
  overview: string
}

export default function AIRecommendations({ tmdbId, mediaType, title, genres, overview }: Props) {
  const [recs, setRecs] = useState<RecommendedMovie[]>([])
  const [loading, setLoading] = useState(false)
  const [fetched, setFetched] = useState(false)

  const fetchRecs = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, genres, overview }),
      })
      const data = await res.json()
      setRecs(data.recommendations ?? [])
    } catch {
      setRecs([])
    }
    setLoading(false)
    setFetched(true)
  }

  return (
    <div className="bg-card rounded-2xl p-6 border border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent" />
          <h3 className="font-semibold text-white">AI Recommendations</h3>
        </div>
        {!fetched && (
          <button
            onClick={fetchRecs}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm rounded-lg transition-colors disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Thinking…' : 'Get Recommendations'}
          </button>
        )}
      </div>

      {!fetched && !loading && (
        <p className="text-sm text-zinc-500">
          Click to get personalized recommendations based on what you're watching.
        </p>
      )}

      {loading && (
        <div className="flex items-center gap-3 py-4 text-zinc-400">
          <Loader2 className="w-5 h-5 animate-spin text-accent" />
          <span className="text-sm">Claude is analyzing your taste…</span>
        </div>
      )}

      {fetched && recs.length === 0 && (
        <p className="text-sm text-zinc-500">No recommendations available right now.</p>
      )}

      {recs.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {recs.map((rec, i) => (
            <Link
              key={i}
              href={`/search?q=${encodeURIComponent(rec.title)}`}
              className="flex flex-col gap-1 p-3 bg-surface hover:bg-border rounded-xl transition-colors group"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-white group-hover:text-accent transition-colors line-clamp-1">{rec.title}</span>
                <Search className="w-3.5 h-3.5 text-zinc-500 group-hover:text-accent flex-shrink-0 mt-0.5 transition-colors" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full">{rec.genre}</span>
                <span className="text-xs text-zinc-500">{rec.year}</span>
              </div>
              <p className="text-xs text-zinc-400 line-clamp-2 mt-0.5">{rec.reason}</p>
            </Link>
          ))}
        </div>
      )}

      {fetched && recs.length > 0 && (
        <button onClick={fetchRecs} className="mt-3 text-xs text-zinc-500 hover:text-accent transition-colors">
          Refresh recommendations
        </button>
      )}
    </div>
  )
}
