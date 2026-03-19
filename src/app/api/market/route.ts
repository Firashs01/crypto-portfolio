import { NextResponse } from 'next/server'
import { getTopCoins } from '@/services/market'

export async function GET() {
  try {
    const coins = await getTopCoins()
    return NextResponse.json(coins)
  } catch (error) {
    console.error('Error in /api/market:', error)
    return NextResponse.json(
      { error: 'Failed to fetch market data' },
      { status: 500 }
    )
  }
}
