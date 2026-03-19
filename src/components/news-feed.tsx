"use client"

import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ExternalLink, Clock } from 'lucide-react'
import type { NewsArticle } from '@/services/market'

export function NewsFeed() {
  const { data: news, isLoading, isError } = useQuery<NewsArticle[]>({
    queryKey: ['market-news'],
    queryFn: async () => {
      const res = await fetch('/api/news')
      if (!res.ok) throw new Error('Network response was not ok')
      return res.json()
    },
  })

  if (isError) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6 text-center text-destructive">
          Failed to load market news. Please try again later.
        </CardContent>
      </Card>
    )
  }

  const getSentimentVariant = (sentiment: string) => {
    switch (sentiment) {
      case 'Bullish': return 'default' // Add a specific green variant in tailwind if desired
      case 'Bearish': return 'destructive'
      default: return 'secondary'
    }
  }

  return (
    <div className="space-y-4">
      {isLoading ? (
        Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-6 w-full" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-4 w-20" />
            </CardFooter>
          </Card>
        ))
      ) : news?.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            No news articles found at the moment.
          </CardContent>
        </Card>
      ) : (
        news?.slice(0, 10).map((article) => ( // Show top 10 for dashboard
          <Card key={article.id} className="hover:border-primary/50 transition-colors">
            <CardHeader className="pb-2 flex flex-row items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-semibold text-primary">{article.source_name}</span>
                  •
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(article.date).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <CardTitle className="text-base leading-tight">
                  <a 
                    href={article.news_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:underline flex items-start gap-2 group"
                  >
                    {article.title}
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity mt-1 flex-shrink-0" />
                  </a>
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pb-3 text-sm text-muted-foreground line-clamp-2">
              {/* CryptoPanic free tier often doesn't give full text, just the title, but if we had it: */}
              {article.text || "Click to read full story."}
            </CardContent>
            <CardFooter className="flex flex-wrap gap-2">
              {article.sentiment !== 'Neutral' && (
                <Badge variant={getSentimentVariant(article.sentiment) as any}>
                  {article.sentiment}
                </Badge>
              )}
              {article.tickers?.slice(0, 3).map((ticker) => (
                <Badge key={ticker} variant="outline" className="text-xs font-normal">
                  ${ticker}
                </Badge>
              ))}
            </CardFooter>
          </Card>
        ))
      )}
    </div>
  )
}
