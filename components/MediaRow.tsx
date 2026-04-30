import MovieCard from './MovieCard'
import type { Movie, TVShow } from '@/types'

interface Props {
  title: string
  items: (Movie | TVShow)[]
  mediaType?: 'movie' | 'tv'
}

export default function MediaRow({ title, items, mediaType }: Props) {
  if (!items?.length) return null
  return (
    <section>
      <h2 className="text-lg sm:text-xl font-bold text-white mb-4">{title}</h2>
      <div className="scroll-row">
        {items.map(item => (
          <MovieCard key={item.id} item={item} mediaType={mediaType} />
        ))}
      </div>
    </section>
  )
}
