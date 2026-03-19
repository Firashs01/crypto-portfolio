import { NextResponse } from 'next/server'
import { getMarketNews } from '@/services/market'

export async function GET() {
  try {
    const news = await getMarketNews()
    return NextResponse.json(news)
  } catch (error) {
    console.error('Error in /api/news:', error)
    return NextResponse.json(
      { error: 'Failed to fetch news data' },
      { status: 500 }
    )
  }
}
