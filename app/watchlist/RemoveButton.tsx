'use client'
import { useState } from 'react'
import { Trash2, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function WatchlistRemoveButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const remove = async (e: React.MouseEvent) => {
    e.preventDefault()
    setLoading(true)
    await supabase.from('watchlist').delete().eq('id', id)
    router.refresh()
    setLoading(false)
  }

  return (
    <button
      onClick={remove}
      className="opacity-0 group-hover:opacity-100 flex-shrink-0 p-1 text-zinc-500 hover:text-red-400 transition-all"
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
    </button>
  )
}
