'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { useWallet } from '@/hooks/use-wallet'
import { Trash2 } from 'lucide-react'

export function WalletTable() {
  const { portfolio, isLoading, deleteAsset } = useWallet()

  if (isLoading) {
    return <div className="h-64 rounded-xl bg-card animate-pulse border"></div>
  }

  if (portfolio.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border rounded-xl bg-card/50 backdrop-blur-md border-dashed">
        <p className="text-muted-foreground mb-4">Your wallet is empty. Add an asset to start tracking.</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border bg-card/50 backdrop-blur-md overflow-hidden shadow-lg">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>Asset</TableHead>
            <TableHead className="text-right">Balance</TableHead>
            <TableHead className="text-right">Avg. Buy Price</TableHead>
            <TableHead className="text-right">Current Price</TableHead>
            <TableHead className="text-right">ROI (%)</TableHead>
            <TableHead className="text-right">Total Value</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {portfolio.map((item) => {
            const isPositive = item.roi >= 0
            
            return (
              <TableRow key={item.id} className="hover:bg-muted/50 transition-colors">
                <TableCell className="font-medium flex items-center gap-3">
                  {item.coin?.image ? (
                    <img src={item.coin.image} alt={item.coin.name} className="w-8 h-8 rounded-full shadow-sm" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground font-bold shadow-sm uppercase">
                      {item.coin_id.substring(0, 2)}
                    </div>
                  )}
                  <div>
                    <div className="capitalize font-bold">{item.coin_id}</div>
                    {item.coin && <div className="text-xs text-muted-foreground uppercase">{item.coin.symbol}</div>}
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {Number(item.quantity).toLocaleString(undefined, { maximumFractionDigits: 6 })}
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(item.purchase_price))}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.currentPrice)}
                </TableCell>
                <TableCell className={`text-right font-bold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                  <div className="flex items-center justify-end gap-1">
                    {isPositive ? '+' : ''}{item.roi.toFixed(2)}%
                  </div>
                </TableCell>
                <TableCell className="text-right font-bold text-base">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(item.totalValue)}
                </TableCell>
                <TableCell>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => deleteAsset.mutate(item.id)}
                    disabled={deleteAsset.isPending}
                    className="h-8 w-8 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
