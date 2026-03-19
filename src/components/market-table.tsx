"use client"

import { useQuery } from '@tanstack/react-query'
import { TrendingDown, TrendingUp } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import type { CoinData } from '@/services/market'

export function MarketTable() {
  const { data: coins, isLoading, isError } = useQuery<CoinData[]>({
    queryKey: ['market-coins'],
    queryFn: async () => {
      const res = await fetch('/api/market')
      if (!res.ok) throw new Error('Network response was not ok')
      return res.json()
    },
  })

  if (isError) {
    return (
      <div className="rounded-md border p-8 text-center text-destructive">
        Failed to load market data. Please try again later.
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Asset</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-right">24h Change</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                <TableCell className="text-right"><Skeleton className="h-6 w-20 ml-auto" /></TableCell>
                <TableCell className="text-right"><Skeleton className="h-6 w-16 ml-auto" /></TableCell>
              </TableRow>
            ))
          ) : (
            coins?.map((coin) => (
              <TableRow key={coin.id}>
                <TableCell className="font-medium flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold overflow-hidden">
                    {/* Fallback to initials if no image is ready */}
                    {coin.symbol[0].toUpperCase()}
                  </div>
                  <span className="capitalize">{coin.name}</span>
                  <span className="text-muted-foreground uppercase text-xs ml-1">
                    {coin.symbol}
                  </span>
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  ${coin.current_price.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 6,
                  })}
                </TableCell>
                <TableCell className="text-right">
                  <div className={`flex items-center justify-end gap-1 text-sm ${
                    coin.price_change_percentage_24h >= 0 
                      ? 'text-green-500' 
                      : 'text-red-500'
                  }`}>
                    {coin.price_change_percentage_24h >= 0 ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <TrendingDown className="h-4 w-4" />
                    )}
                    {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
