import { redis } from '@/lib/redis'

const COINGECKO_API = 'https://api.coingecko.com/api/v3'
const CRYPTOPANIC_API = 'https://cryptopanic.com/api/v1'

const CRYPTOPANIC_KEY = process.env.CRYPTOPANIC_API_KEY
const COINGECKO_KEY = process.env.COINGECKO_API_KEY // Optional for free tier

export interface CoinData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number;
}

export interface NewsArticle {
  id: number;
  news_url: string;
  image_url: string;
  title: string;
  text: string;
  source_name: string;
  date: string;
  topics: string[];
  sentiment: string;
  type: string;
  tickers: string[];
}

export async function getTopCoins(): Promise<CoinData[]> {
  const cacheKey = 'market:top-coins'
  
  // 1. Try to fetch from Redis
  try {
    const cached = await redis.get<CoinData[]>(cacheKey)
    if (cached) {
      return cached
    }
  } catch (error) {
    console.error('Redis cache error:', error)
  }

  // 2. If not in cache, fetch from CoinGecko
  try {
    const headers: HeadersInit = {}
    if (COINGECKO_KEY) {
      headers['x-cg-demo-api-key'] = COINGECKO_KEY
    }

    const res = await fetch(
      `${COINGECKO_API}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false`,
      { headers }
    )

    if (!res.ok) {
      throw new Error(`CoinGecko API error: ${res.statusText}`)
    }

    const data: CoinData[] = await res.json()

    // 3. Save to Redis with a 30 second TTL
    try {
      await redis.set(cacheKey, data, { ex: 30 })
    } catch (error) {
      console.error('Redis save error:', error)
    }

    return data
  } catch (error) {
    console.error('Failed to fetch top coins:', error)
    throw error
  }
}

export async function getMarketNews(): Promise<NewsArticle[]> {
  if (!CRYPTOPANIC_KEY) {
    console.warn('CRYPTOPANIC_API_KEY is not set')
    return []
  }

  const cacheKey = 'market:news'

  // 1. Try to fetch from Redis
  try {
    const cached = await redis.get<NewsArticle[]>(cacheKey)
    if (cached) {
      return cached
    }
  } catch (error) {
    console.error('Redis cache error:', error)
  }

  // 2. Fetch from CryptoPanic
  try {
    const res = await fetch(
      `${CRYPTOPANIC_API}/posts/?auth_token=${CRYPTOPANIC_KEY}&public=true`
    )

    if (!res.ok) {
      throw new Error(`CryptoPanic API error: ${res.statusText}`)
    }

    const data = await res.json()
    
    // Transform CryptoPanic response to our cleaner interface
    // Note: CryptoPanic free tier doesn't always include sentiment or images directly in root
    const news: NewsArticle[] = data.results.map((item: any) => ({
      id: item.id,
      title: item.title,
      news_url: item.url,
      source_name: item.source.title,
      date: item.created_at,
      sentiment: item.votes?.positive > item.votes?.negative ? 'Bullish' : 
                 item.votes?.negative > item.votes?.positive ? 'Bearish' : 'Neutral',
      tickers: item.currencies ? item.currencies.map((c: any) => c.code) : []
    }))

    // 3. Save to Redis with a 5 minute (300 seconds) TTL
    try {
      await redis.set(cacheKey, news, { ex: 300 })
    } catch (error) {
      console.error('Redis save error:', error)
    }

    return news
  } catch (error) {
    console.error('Failed to fetch market news:', error)
    throw error
  }
}

export async function getCoinsByIds(ids: string[]): Promise<CoinData[]> {
  if (!ids || ids.length === 0) return []
  
  const cacheKey = `market:coins:${ids.sort().join(',')}`
  
  try {
    const cached = await redis.get<CoinData[]>(cacheKey)
    if (cached) {
      return cached
    }
  } catch (error) {
    console.error('Redis cache error:', error)
  }

  try {
    const headers: HeadersInit = {}
    if (COINGECKO_KEY) {
      headers['x-cg-demo-api-key'] = COINGECKO_KEY
    }

    const idsParam = ids.join(',')
    const res = await fetch(
      `${COINGECKO_API}/coins/markets?vs_currency=usd&ids=${idsParam}&sparkline=false`,
      { headers }
    )

    if (!res.ok) {
      throw new Error(`CoinGecko API error: ${res.statusText}`)
    }

    const data: CoinData[] = await res.json()

    // Save to Redis with a 30 second TTL
    try {
      if (data && data.length > 0) {
        await redis.set(cacheKey, data, { ex: 30 })
      }
    } catch (error) {
      console.error('Redis save error:', error)
    }

    return data
  } catch (error) {
    console.error('Failed to fetch specific coins:', error)
    throw error
  }
}
