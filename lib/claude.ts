import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export interface RecommendationInput {
  currentTitle: string
  currentGenres: string[]
  currentOverview: string
  watchlistTitles: string[]
}

export interface RecommendedMovie {
  title: string
  reason: string
  genre: string
  year: string
}

export const getAIRecommendations = async (input: RecommendationInput): Promise<RecommendedMovie[]> => {
  const watchlistContext = input.watchlistTitles.length > 0
    ? `The user has these titles in their watchlist: ${input.watchlistTitles.slice(0, 10).join(', ')}.`
    : 'The user has no watchlist items yet.'

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: 'You are a movie and TV show recommendation engine. Always respond with valid JSON only, no markdown or extra text.',
    messages: [
      {
        role: 'user',
        content: `The user is watching "${input.currentTitle}" (genres: ${input.currentGenres.join(', ')}).
Overview: ${input.currentOverview}
${watchlistContext}

Recommend 6 movies or TV shows they would enjoy. Return a JSON array with objects having these exact keys: title, reason, genre, year.
Example: [{"title":"Inception","reason":"Similar mind-bending plot","genre":"Sci-Fi","year":"2010"}]`,
      },
    ],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : '[]'
  try {
    return JSON.parse(text)
  } catch {
    return []
  }
}
