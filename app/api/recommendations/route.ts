import { NextRequest, NextResponse } from 'next/server'
import { getAIRecommendations } from '@/lib/claude'
import { createServerSupabaseClient } from '@/lib/supabase-server'

export async function POST(req: NextRequest) {
  try {
    const { title, genres, overview } = await req.json()

    const supabase = await createServerSupabaseClient()
    const { data: { user } } = await supabase.auth.getUser()

    let watchlistTitles: string[] = []
    if (user) {
      const { data } = await supabase
        .from('watchlist')
        .select('title')
        .eq('user_id', user.id)
        .limit(10)
      watchlistTitles = data?.map((w: { title: string }) => w.title) ?? []
    }

    const recommendations = await getAIRecommendations({
      currentTitle: title,
      currentGenres: genres,
      currentOverview: overview,
      watchlistTitles,
    })

    return NextResponse.json({ recommendations })
  } catch (err) {
    console.error('Recommendations error:', err)
    return NextResponse.json({ recommendations: [] }, { status: 500 })
  }
}
