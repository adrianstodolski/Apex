'use client'

import { useEffect, useState } from 'react'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { TopNav } from '@/components/dashboard/TopNav'
import { api } from '@/lib/api/client'
import {
  ThumbsUp,
  ThumbsDown,
  Twitter,
  MessageCircle,
  Newspaper,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertCircle
} from 'lucide-react'

interface SentimentData {
  overall_score: number
  twitter: {
    sentiment: number
    mentions: number
    positive: number
    negative: number
    neutral: number
  }
  reddit: {
    sentiment: number
    posts: number
    comments: number
  }
  news: {
    sentiment: number
    articles: number
    headlines: string[]
  }
  trend: string
}

export default function SentimentPage() {
  const [selectedSymbol, setSelectedSymbol] = useState('BTC')
  const [sentiment, setSentiment] = useState<SentimentData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSentiment = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const { data } = await api.getSentiment(selectedSymbol)
        console.log('Sentiment data:', data)

        if (data.sentiment) {
          setSentiment(data.sentiment)
        }
      } catch (err: any) {
        console.error('Failed to fetch sentiment:', err)
        setError(err.message || 'Failed to fetch sentiment data')
      } finally {
        setIsLoading(false)
      }
    }

    fetchSentiment()

    // Refresh every 60 seconds
    const interval = setInterval(fetchSentiment, 60000)
    return () => clearInterval(interval)
  }, [selectedSymbol])

  const symbols = ['BTC', 'ETH', 'SOL']

  // Calculate sentiment color and label
  const getSentimentInfo = (score: number) => {
    if (score > 0.6) return { color: 'text-accent-green', bg: 'bg-accent-green/10', border: 'border-accent-green/30', label: 'Very Positive', icon: ThumbsUp }
    if (score > 0.2) return { color: 'text-accent-green', bg: 'bg-accent-green/10', border: 'border-accent-green/30', label: 'Positive', icon: TrendingUp }
    if (score > -0.2) return { color: 'text-accent-yellow', bg: 'bg-accent-yellow/10', border: 'border-accent-yellow/30', label: 'Neutral', icon: Minus }
    if (score > -0.6) return { color: 'text-accent-red', bg: 'bg-accent-red/10', border: 'border-accent-red/30', label: 'Negative', icon: TrendingDown }
    return { color: 'text-accent-red', bg: 'bg-accent-red/10', border: 'border-accent-red/30', label: 'Very Negative', icon: ThumbsDown }
  }

  const overallSentiment = sentiment ? getSentimentInfo(sentiment.overall_score) : null

  return (
    <div className="flex min-h-screen bg-background-primary">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <TopNav />

        <main className="flex-1 p-6 overflow-auto">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-text-primary mb-2">
                Sentiment Analysis
              </h1>
              <p className="text-text-secondary">
                Real-time social media and news sentiment tracking
              </p>
            </div>

            {/* Symbol Selector */}
            <div className="flex gap-2">
              {symbols.map((symbol) => (
                <button
                  key={symbol}
                  onClick={() => setSelectedSymbol(symbol)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    selectedSymbol === symbol
                      ? 'bg-accent-purple text-white'
                      : 'bg-background-secondary text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {symbol}
                </button>
              ))}
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="card bg-accent-red/10 border-accent-red/30 mb-6">
              <div className="flex items-center gap-3">
                <AlertCircle size={24} className="text-accent-red" />
                <div>
                  <h3 className="text-lg font-semibold text-accent-red">Error Loading Sentiment</h3>
                  <p className="text-text-secondary mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading ? (
            <div className="space-y-6">
              <div className="card animate-pulse">
                <div className="h-48 bg-background-tertiary rounded"></div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="card animate-pulse">
                    <div className="h-40 bg-background-tertiary rounded"></div>
                  </div>
                ))}
              </div>
            </div>
          ) : sentiment && overallSentiment ? (
            <>
              {/* Overall Sentiment Card */}
              <div className={`card ${overallSentiment.bg} ${overallSentiment.border} border mb-8`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-4 ${overallSentiment.bg} rounded-2xl`}>
                      <overallSentiment.icon size={32} className={overallSentiment.color} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-text-primary mb-1">
                        Overall Sentiment
                      </h2>
                      <p className={`text-lg font-semibold ${overallSentiment.color}`}>
                        {overallSentiment.label}
                      </p>
                    </div>
                  </div>

                  {/* Sentiment Score Gauge */}
                  <div className="text-right">
                    <div className="text-4xl font-bold text-text-primary mb-1">
                      {(sentiment.overall_score * 100).toFixed(0)}
                    </div>
                    <div className="text-sm text-text-secondary">Sentiment Score</div>

                    {/* Visual Bar */}
                    <div className="w-48 h-3 bg-background-tertiary rounded-full overflow-hidden mt-3">
                      <div
                        className={`h-full ${
                          sentiment.overall_score > 0 ? 'bg-accent-green' : 'bg-accent-red'
                        } rounded-full transition-all duration-500`}
                        style={{
                          width: `${Math.abs(sentiment.overall_score) * 100}%`,
                          marginLeft: sentiment.overall_score < 0 ? `${100 - Math.abs(sentiment.overall_score) * 100}%` : '0'
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Source Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Twitter Sentiment */}
                <div className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-text-primary mb-1">Twitter</h3>
                      <p className="text-sm text-text-secondary">Social Media Sentiment</p>
                    </div>
                    <div className="p-3 bg-accent-blue/10 rounded-xl">
                      <Twitter size={24} className="text-accent-blue" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Sentiment Score</span>
                      <span className={`text-lg font-bold ${
                        sentiment.twitter.sentiment > 0 ? 'text-accent-green' : 'text-accent-red'
                      }`}>
                        {(sentiment.twitter.sentiment * 100).toFixed(0)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Mentions</span>
                      <span className="text-lg font-bold text-text-primary">
                        {sentiment.twitter.mentions.toLocaleString()}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-background-tertiary">
                      <div className="grid grid-cols-3 gap-2 text-xs text-center">
                        <div>
                          <div className="text-accent-green font-semibold">
                            {sentiment.twitter.positive}%
                          </div>
                          <div className="text-text-tertiary">Positive</div>
                        </div>
                        <div>
                          <div className="text-accent-yellow font-semibold">
                            {sentiment.twitter.neutral}%
                          </div>
                          <div className="text-text-tertiary">Neutral</div>
                        </div>
                        <div>
                          <div className="text-accent-red font-semibold">
                            {sentiment.twitter.negative}%
                          </div>
                          <div className="text-text-tertiary">Negative</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reddit Sentiment */}
                <div className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-text-primary mb-1">Reddit</h3>
                      <p className="text-sm text-text-secondary">Community Discussions</p>
                    </div>
                    <div className="p-3 bg-accent-orange/10 rounded-xl">
                      <MessageCircle size={24} className="text-accent-orange" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Sentiment Score</span>
                      <span className={`text-lg font-bold ${
                        sentiment.reddit.sentiment > 0 ? 'text-accent-green' : 'text-accent-red'
                      }`}>
                        {(sentiment.reddit.sentiment * 100).toFixed(0)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Posts</span>
                      <span className="text-lg font-bold text-text-primary">
                        {sentiment.reddit.posts.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Comments</span>
                      <span className="text-lg font-bold text-text-primary">
                        {sentiment.reddit.comments.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* News Sentiment */}
                <div className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-text-primary mb-1">News</h3>
                      <p className="text-sm text-text-secondary">Media Coverage</p>
                    </div>
                    <div className="p-3 bg-accent-purple/10 rounded-xl">
                      <Newspaper size={24} className="text-accent-purple" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Sentiment Score</span>
                      <span className={`text-lg font-bold ${
                        sentiment.news.sentiment > 0 ? 'text-accent-green' : 'text-accent-red'
                      }`}>
                        {(sentiment.news.sentiment * 100).toFixed(0)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Articles</span>
                      <span className="text-lg font-bold text-text-primary">
                        {sentiment.news.articles.toLocaleString()}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-background-tertiary">
                      <div className="text-xs text-text-tertiary">
                        Last 24 hours coverage
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sentiment Trend */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="card">
                  <h3 className="text-xl font-bold text-text-primary mb-4">
                    Sentiment Breakdown
                  </h3>

                  <div className="space-y-4">
                    {/* Positive */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <ThumbsUp size={16} className="text-accent-green" />
                          <span className="text-text-secondary">Positive</span>
                        </div>
                        <span className="text-sm font-semibold text-accent-green">
                          {sentiment.twitter.positive}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-background-tertiary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent-green rounded-full"
                          style={{ width: `${sentiment.twitter.positive}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Neutral */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Minus size={16} className="text-accent-yellow" />
                          <span className="text-text-secondary">Neutral</span>
                        </div>
                        <span className="text-sm font-semibold text-accent-yellow">
                          {sentiment.twitter.neutral}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-background-tertiary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent-yellow rounded-full"
                          style={{ width: `${sentiment.twitter.neutral}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Negative */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <ThumbsDown size={16} className="text-accent-red" />
                          <span className="text-text-secondary">Negative</span>
                        </div>
                        <span className="text-sm font-semibold text-accent-red">
                          {sentiment.twitter.negative}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-background-tertiary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent-red rounded-full"
                          style={{ width: `${sentiment.twitter.negative}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h3 className="text-xl font-bold text-text-primary mb-4">
                    Market Trend
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-background-tertiary rounded-xl">
                      <span className="text-text-secondary">Current Trend</span>
                      <div className="flex items-center gap-2">
                        {sentiment.trend === 'bullish' ? (
                          <>
                            <TrendingUp size={20} className="text-accent-green" />
                            <span className="badge-positive">Bullish</span>
                          </>
                        ) : (
                          <>
                            <TrendingDown size={20} className="text-accent-red" />
                            <span className="badge-negative">Bearish</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="p-4 bg-background-tertiary rounded-xl">
                      <p className="text-sm text-text-secondary mb-2">Analysis Summary</p>
                      <p className="text-text-primary">
                        Based on {sentiment.twitter.mentions.toLocaleString()} Twitter mentions,
                        {' '}{sentiment.reddit.posts} Reddit posts, and {sentiment.news.articles} news articles,
                        the overall market sentiment for {selectedSymbol} is {overallSentiment.label.toLowerCase()}.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Headlines */}
              <div className="card">
                <h3 className="text-xl font-bold text-text-primary mb-4">
                  Recent News Headlines
                </h3>

                {sentiment.news.headlines && sentiment.news.headlines.length > 0 ? (
                  <div className="space-y-3">
                    {sentiment.news.headlines.slice(0, 5).map((headline, index) => (
                      <div
                        key={index}
                        className="p-4 bg-background-secondary hover:bg-background-tertiary rounded-xl transition cursor-pointer"
                      >
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-accent-purple/10 rounded-lg">
                            <Newspaper size={16} className="text-accent-purple" />
                          </div>
                          <div className="flex-1">
                            <p className="text-text-primary">{headline}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-text-tertiary">
                    No recent headlines available
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="card">
              <div className="text-center py-12">
                <MessageCircle size={48} className="text-text-tertiary mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-text-primary mb-2">No Sentiment Data Available</h3>
                <p className="text-text-secondary">Try selecting a different symbol or check back later.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
