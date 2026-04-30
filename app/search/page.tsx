import { Suspense } from 'react'
import SearchContent from './SearchContent'

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-12">
        <h1 className="text-3xl font-bold mb-6">Search</h1>
        <div className="h-12 bg-surface rounded-xl animate-pulse max-w-xl mb-8" />
      </div>
    }>
      <SearchContent />
    </Suspense>
  )
}
