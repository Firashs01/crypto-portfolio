'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useWallet } from '@/hooks/use-wallet'
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react'

export function PortfolioSummary() {
  const { portfolio, isLoading } = useWallet()

  if (isLoading) {
    return <div className="h-32 rounded-xl bg-card animate-pulse border"></div>
  }

  const totalValue = portfolio.reduce((sum, item) => sum + item.totalValue, 0)
  const totalCost = portfolio.reduce((sum, item) => sum + (Number(item.purchase_price) * Number(item.quantity)), 0)
  const totalRoi = totalCost > 0 ? ((totalValue - totalCost) / totalCost) * 100 : 0

  const isPositive = totalRoi >= 0

  return (
    <Card className="bg-card/50 backdrop-blur-md border-border/50 shadow-lg relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Total Balance
        </CardTitle>
        <Wallet className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold tracking-tight">
          {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalValue)}
        </div>
        <p className={`text-sm mt-3 flex items-center font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          {isPositive ? <TrendingUp className="mr-1 h-4 w-4" /> : <TrendingDown className="mr-1 h-4 w-4" />}
          {isPositive ? '+' : ''}{totalRoi.toFixed(2)}% All Time
        </p>
      </CardContent>
    </Card>
  )
}
