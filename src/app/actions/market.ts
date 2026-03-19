'use server'

import { getCoinsByIds } from '@/services/market'

export async function fetchCoinsByIds(ids: string[]) {
  return await getCoinsByIds(ids)
}
