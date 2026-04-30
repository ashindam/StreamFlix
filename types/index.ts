export interface Movie {
  id: number
  title: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  vote_average: number
  genre_ids: number[]
  popularity: number
  vote_count: number
  media_type?: 'movie'
}

export interface TVShow {
  id: number
  name: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  first_air_date: string
  vote_average: number
  genre_ids: number[]
  popularity: number
  vote_count: number
  media_type?: 'tv'
}

export type MediaItem = Movie | TVShow

export interface Genre {
  id: number
  name: string
}

export interface VideoResult {
  id: string
  key: string
  name: string
  site: string
  type: string
  official: boolean
}

export interface CastMember {
  id: number
  name: string
  character: string
  profile_path: string | null
}

export interface MovieDetails extends Movie {
  genres: Genre[]
  runtime: number
  tagline: string
  status: string
  imdb_id: string | null
  videos: { results: VideoResult[] }
  credits: { cast: CastMember[] }
  similar: { results: Movie[] }
}

export interface TVDetails extends TVShow {
  genres: Genre[]
  episode_run_time: number[]
  tagline: string
  status: string
  number_of_seasons: number
  number_of_episodes: number
  external_ids?: { imdb_id: string | null }
  videos: { results: VideoResult[] }
  credits: { cast: CastMember[] }
  similar: { results: TVShow[] }
}

export interface Ratings {
  imdbRating: string
  rottenTomatoesRating: string
  imdbVotes: string
}

export interface WatchlistItem {
  id: string
  user_id: string
  tmdb_id: number
  media_type: 'movie' | 'tv'
  title: string
  poster_path: string | null
  vote_average: number
  added_at: string
}

export interface ExternalIds {
  imdb_id: string | null
  tvdb_id?: number | null
}
