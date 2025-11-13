'use client'

import { useEffect, useState } from 'react'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { TopNav } from '@/components/dashboard/TopNav'
import { TradingViewChart } from '@/components/charts/TradingViewChart'
import { api } from '@/lib/api/client'
import { TrendingUp, TrendingDown, Brain, Clock, Target, AlertCircle } from 'lucide-react'

interface Prediction {
  price_1h: number
  price_4h: number
  price_24h: number
  confidence: number
  trend: string
  pattern: string
  signals: {
    buy: number
    sell: number
    hold: number
  }
}

export default function PredictionsPage() {
  const [selectedSymbol, setSelectedSymbol] = useState('BTC')
  const [prediction, setPrediction] = useState<Prediction | null>(null)
  const [chartData, setChartData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPredictions = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const { data } = await api.getPredictions(selectedSymbol, '1h', 200)
        console.log('Prediction data:', data)

        if (data.prediction) {
          setPrediction(data.prediction)
        }

        // Fetch chart data for visualization
        const chartResponse = await api.getChartData(selectedSymbol, '1h', 100)
        if (chartResponse.data.candles) {
          setChartData(chartResponse.data.candles)
        }
      } catch (err: any) {
        console.error('Failed to fetch predictions:', err)
        setError(err.message || 'Failed to fetch predictions')
      } finally {
        setIsLoading(false)
      }
    }

    fetchPredictions()

    // Refresh every 60 seconds
    const interval = setInterval(fetchPredictions, 60000)
    return () => clearInterval(interval)
  }, [selectedSymbol])

  const symbols = ['BTC', 'ETH', 'SOL']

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
                ML Predictions
              </h1>
              <p className="text-text-secondary">
                Advanced machine learning predictions with confidence scores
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
                  <h3 className="text-lg font-semibold text-accent-red">Error Loading Predictions</h3>
                  <p className="text-text-secondary mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-32 bg-background-tertiary rounded"></div>
                </div>
              ))}
            </div>
          ) : prediction ? (
            <>
              {/* Prediction Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* 1 Hour Prediction */}
                <div className="card-hover">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-accent-blue/10 rounded-xl">
                      <Clock size={24} className="text-accent-blue" />
                    </div>
                    <span className="text-xs text-text-tertiary">Next 1 Hour</span>
                  </div>
                  <h3 className="text-sm text-text-secondary mb-2">Predicted Price</h3>
                  <p className="text-3xl font-bold text-text-primary mb-4">
                    ${prediction.price_1h?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || 'N/A'}
                  </p>
                  <div className="flex items-center gap-2">
                    <TrendingUp size={16} className="text-accent-green" />
                    <span className="text-sm text-accent-green font-medium">Short Term</span>
                  </div>
                </div>

                {/* 4 Hour Prediction */}
                <div className="card-hover">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-accent-purple/10 rounded-xl">
                      <Target size={24} className="text-accent-purple" />
                    </div>
                    <span className="text-xs text-text-tertiary">Next 4 Hours</span>
                  </div>
                  <h3 className="text-sm text-text-secondary mb-2">Predicted Price</h3>
                  <p className="text-3xl font-bold text-text-primary mb-4">
                    ${prediction.price_4h?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || 'N/A'}
                  </p>
                  <div className="flex items-center gap-2">
                    <TrendingUp size={16} className="text-accent-purple" />
                    <span className="text-sm text-accent-purple font-medium">Medium Term</span>
                  </div>
                </div>

                {/* 24 Hour Prediction */}
                <div className="card-hover">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-accent-green/10 rounded-xl">
                      <Brain size={24} className="text-accent-green" />
                    </div>
                    <span className="text-xs text-text-tertiary">Next 24 Hours</span>
                  </div>
                  <h3 className="text-sm text-text-secondary mb-2">Predicted Price</h3>
                  <p className="text-3xl font-bold text-text-primary mb-4">
                    ${prediction.price_24h?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || 'N/A'}
                  </p>
                  <div className="flex items-center gap-2">
                    <TrendingUp size={16} className="text-accent-green" />
                    <span className="text-sm text-accent-green font-medium">Long Term</span>
                  </div>
                </div>
              </div>

              {/* Analysis Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Confidence & Trend */}
                <div className="card">
                  <h3 className="text-xl font-bold text-text-primary mb-4">
                    Model Confidence
                  </h3>

                  {/* Confidence Bar */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-text-secondary">Confidence Score</span>
                      <span className="text-sm font-semibold text-text-primary">
                        {(prediction.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full h-3 bg-background-tertiary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-accent-green to-accent-blue rounded-full transition-all duration-500"
                        style={{ width: `${prediction.confidence * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Trend */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Detected Trend</span>
                      <div className="flex items-center gap-2">
                        {prediction.trend === 'bullish' ? (
                          <>
                            <TrendingUp size={16} className="text-accent-green" />
                            <span className="badge-positive">Bullish</span>
                          </>
                        ) : (
                          <>
                            <TrendingDown size={16} className="text-accent-red" />
                            <span className="badge-negative">Bearish</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Pattern</span>
                      <span className="text-text-primary font-medium">{prediction.pattern || 'Unknown'}</span>
                    </div>
                  </div>
                </div>

                {/* Trading Signals */}
                <div className="card">
                  <h3 className="text-xl font-bold text-text-primary mb-4">
                    Trading Signals
                  </h3>

                  <div className="space-y-4">
                    {/* Buy Signal */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-text-secondary">Buy Signal</span>
                        <span className="text-sm font-semibold text-accent-green">
                          {(prediction.signals?.buy * 100 || 0).toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-background-tertiary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent-green rounded-full"
                          style={{ width: `${(prediction.signals?.buy || 0) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Hold Signal */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-text-secondary">Hold Signal</span>
                        <span className="text-sm font-semibold text-accent-yellow">
                          {(prediction.signals?.hold * 100 || 0).toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-background-tertiary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent-yellow rounded-full"
                          style={{ width: `${(prediction.signals?.hold || 0) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Sell Signal */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-text-secondary">Sell Signal</span>
                        <span className="text-sm font-semibold text-accent-red">
                          {(prediction.signals?.sell * 100 || 0).toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-background-tertiary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent-red rounded-full"
                          style={{ width: `${(prediction.signals?.sell || 0) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chart with Predictions */}
              <div className="card">
                <h3 className="text-xl font-bold text-text-primary mb-4">
                  Price Chart with ML Overlay
                </h3>
                {chartData.length > 0 ? (
                  <TradingViewChart data={chartData} height={500} />
                ) : (
                  <div className="h-[500px] bg-background-tertiary rounded-xl flex items-center justify-center">
                    <p className="text-text-tertiary">Loading chart data...</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="card">
              <div className="text-center py-12">
                <Brain size={48} className="text-text-tertiary mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-text-primary mb-2">No Predictions Available</h3>
                <p className="text-text-secondary">Try selecting a different symbol or check back later.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
