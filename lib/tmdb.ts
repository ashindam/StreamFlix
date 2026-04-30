const TMDB_BASE = 'https://api.themoviedb.org/3'
export const TMDB_IMG = 'https://image.tmdb.org/t/p'

export const imgUrl = (path: string | null, size = 'w500') =>
  path ? `${TMDB_IMG}/${size}${path}` : null

const get = async (endpoint: string, params: Record<string, string> = {}) => {
  const url = new URL(`${TMDB_BASE}${endpoint}`)
  url.searchParams.set('api_key', process.env.TMDB_API_KEY!)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  const res = await fetch(url.toString(), { next: { revalidate: 3600 } })
  if (!res.ok) throw new Error(`TMDB ${res.status}: ${endpoint}`)
  return res.json()
}

export const getTrending = (type: 'movie' | 'tv' | 'all' = 'all', window: 'day' | 'week' = 'week') =>
  get(`/trending/${type}/${window}`)

export const getMovies = (cat: 'popular' | 'top_rated' | 'upcoming' | 'now_playing' = 'popular', page = '1') =>
  get(`/movie/${cat}`, { page })

export const getShows = (cat: 'popular' | 'top_rated' | 'on_the_air' | 'airing_today' = 'popular', page = '1') =>
  get(`/tv/${cat}`, { page })

export const getMovieDetails = (id: number) =>
  get(`/movie/${id}`, { append_to_response: 'videos,credits,similar' })

export const getTVDetails = (id: number) =>
  get(`/tv/${id}`, { append_to_response: 'videos,credits,similar,external_ids' })

export const getExternalIds = (id: number, type: 'movie' | 'tv') =>
  get(`/${type}/${id}/external_ids`)

export const searchMulti = (query: string, page = '1') =>
  get('/search/multi', { query, page, include_adult: 'false' })

export const discoverMovies = (genreId: string, page = '1') =>
  get('/discover/movie', { with_genres: genreId, page, sort_by: 'popularity.desc' })

export const discoverShows = (genreId: string, page = '1') =>
  get('/discover/tv', { with_genres: genreId, page, sort_by: 'popularity.desc' })

export const getMovieGenres = () => get('/genre/movie/list')
export const getTVGenres = () => get('/genre/tv/list')

export const pickTrailer = (videos: { results: { type: string; site: string; key: string; official: boolean }[] }) => {
  const r = videos?.results ?? []
  return (
    r.find(v => v.type === 'Trailer' && v.site === 'YouTube' && v.official)?.key ??
    r.find(v => v.type === 'Trailer' && v.site === 'YouTube')?.key ??
    r.find(v => v.site === 'YouTube')?.key ??
    null
  )
}
