import type { Ratings } from '@/types'

export const getRatings = async (imdbId: string): Promise<Ratings | null> => {
  if (!imdbId || !process.env.OMDB_API_KEY) return null
  try {
    const res = await fetch(
      `https://www.omdbapi.com/?i=${imdbId}&apikey=${process.env.OMDB_API_KEY}`,
      { next: { revalidate: 86400 } }
    )
    const data = await res.json()
    if (data.Response === 'False') return null
    const rt = data.Ratings?.find((r: { Source: string }) => r.Source === 'Rotten Tomatoes')?.Value ?? 'N/A'
    return {
      imdbRating: data.imdbRating ?? 'N/A',
      rottenTomatoesRating: rt,
      imdbVotes: data.imdbVotes ?? 'N/A',
    }
  } catch {
    return null
  }
}
