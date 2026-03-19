import { MarketTable } from "@/components/market-table"
import { NewsFeed } from "@/components/news-feed"

export default function NewsPage() {
  return (
    <div className="container mx-auto p-4 lg:p-8 max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-2">Market Intelligence</h1>
        <p className="text-xl text-muted-foreground">Real-time global news and asset performance.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">Top Assets</h2>
          </div>
          <MarketTable />
        </div>
        
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">Latest News</h2>
          </div>
          <NewsFeed />
        </div>
      </div>
    </div>
  )
}
