'use client'

import { useEffect, useState } from 'react'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { TopNav } from '@/components/dashboard/TopNav'
import { TradingViewChart } from '@/components/charts/TradingViewChart'
import { api } from '@/lib/api/client'
import { Activity, TrendingUp, ArrowUpDown, Maximize2, AlertCircle } from 'lucide-react'

interface Indicators {
  rsi: number[]
  macd: {
    macd: number[]
    signal: number[]
    histogram: number[]
  }
  bollinger: {
    upper: number[]
    middle: number[]
    lower: number[]
  }
  sma: number[]
  ema: number[]
}

export default function IndicatorsPage() {
  const [selectedSymbol, setSelectedSymbol] = useState('BTC')
  const [indicators, setIndicators] = useState<Indicators | null>(null)
  const [chartData, setChartData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchIndicators = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const { data } = await api.getIndicators(selectedSymbol, '1h', 100)
        console.log('Indicators data:', data)

        if (data.indicators) {
          setIndicators(data.indicators)
        }

        // Fetch chart data
        const chartResponse = await api.getChartData(selectedSymbol, '1h', 100)
        if (chartResponse.data.candles) {
          setChartData(chartResponse.data.candles)
        }
      } catch (err: any) {
        console.error('Failed to fetch indicators:', err)
        setError(err.message || 'Failed to fetch indicators')
      } finally {
        setIsLoading(false)
      }
    }

    fetchIndicators()

    // Refresh every 30 seconds
    const interval = setInterval(fetchIndicators, 30000)
    return () => clearInterval(interval)
  }, [selectedSymbol])

  const symbols = ['BTC', 'ETH', 'SOL']

  // Get latest RSI value
  const latestRSI = indicators?.rsi?.[indicators.rsi.length - 1] || 0
  const rsiStatus = latestRSI > 70 ? 'Overbought' : latestRSI < 30 ? 'Oversold' : 'Neutral'
  const rsiColor = latestRSI > 70 ? 'text-accent-red' : latestRSI < 30 ? 'text-accent-green' : 'text-accent-yellow'

  // Get latest MACD values
  const latestMACD = indicators?.macd?.macd?.[indicators.macd.macd.length - 1] || 0
  const latestSignal = indicators?.macd?.signal?.[indicators.macd.signal.length - 1] || 0
  const macdTrend = latestMACD > latestSignal ? 'Bullish' : 'Bearish'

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
                Technical Indicators
              </h1>
              <p className="text-text-secondary">
                Real-time technical analysis indicators for advanced trading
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
                  <h3 className="text-lg font-semibold text-accent-red">Error Loading Indicators</h3>
                  <p className="text-text-secondary mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-48 bg-background-tertiary rounded"></div>
                </div>
              ))}
            </div>
          ) : indicators ? (
            <>
              {/* Indicator Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* RSI Card */}
                <div className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-text-primary mb-1">RSI</h3>
                      <p className="text-sm text-text-secondary">Relative Strength Index</p>
                    </div>
                    <div className="p-3 bg-accent-purple/10 rounded-xl">
                      <Activity size={24} className="text-accent-purple" />
                    </div>
                  </div>

                  {/* RSI Gauge */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-3xl font-bold text-text-primary">
                        {latestRSI.toFixed(2)}
                      </span>
                      <span className={`text-sm font-semibold ${rsiColor}`}>
                        {rsiStatus}
                      </span>
                    </div>

                    {/* Visual Bar */}
                    <div className="relative w-full h-4 bg-background-tertiary rounded-full overflow-hidden">
                      {/* Zones */}
                      <div className="absolute inset-0 flex">
                        <div className="w-[30%] bg-accent-green/20"></div>
                        <div className="w-[40%] bg-accent-yellow/20"></div>
                        <div className="w-[30%] bg-accent-red/20"></div>
                      </div>
                      {/* Indicator */}
                      <div
                        className="absolute top-0 h-full w-1 bg-white"
                        style={{ left: `${latestRSI}%` }}
                      ></div>
                    </div>

                    <div className="flex justify-between text-xs text-text-tertiary mt-1">
                      <span>0 (Oversold)</span>
                      <span>50 (Neutral)</span>
                      <span>100 (Overbought)</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-accent-green/10 border border-accent-green/30 rounded-lg p-2">
                      <div className="text-xs text-text-tertiary mb-1">Oversold</div>
                      <div className="text-sm font-semibold text-accent-green">&lt; 30</div>
                    </div>
                    <div className="bg-accent-yellow/10 border border-accent-yellow/30 rounded-lg p-2">
                      <div className="text-xs text-text-tertiary mb-1">Neutral</div>
                      <div className="text-sm font-semibold text-accent-yellow">30-70</div>
                    </div>
                    <div className="bg-accent-red/10 border border-accent-red/30 rounded-lg p-2">
                      <div className="text-xs text-text-tertiary mb-1">Overbought</div>
                      <div className="text-sm font-semibold text-accent-red">&gt; 70</div>
                    </div>
                  </div>
                </div>

                {/* MACD Card */}
                <div className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-text-primary mb-1">MACD</h3>
                      <p className="text-sm text-text-secondary">Moving Average Convergence Divergence</p>
                    </div>
                    <div className="p-3 bg-accent-blue/10 rounded-xl">
                      <TrendingUp size={24} className="text-accent-blue" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">MACD Line</span>
                      <span className="text-lg font-bold text-text-primary">
                        {latestMACD.toFixed(4)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Signal Line</span>
                      <span className="text-lg font-bold text-text-primary">
                        {latestSignal.toFixed(4)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Histogram</span>
                      <span className="text-lg font-bold text-text-primary">
                        {(latestMACD - latestSignal).toFixed(4)}
                      </span>
                    </div>

                    <div className="pt-4 border-t border-background-tertiary">
                      <div className="flex items-center justify-between">
                        <span className="text-text-secondary">Trend</span>
                        <div className="flex items-center gap-2">
                          {macdTrend === 'Bullish' ? (
                            <>
                              <TrendingUp size={16} className="text-accent-green" />
                              <span className="badge-positive">Bullish</span>
                            </>
                          ) : (
                            <>
                              <TrendingUp size={16} className="text-accent-red rotate-180" />
                              <span className="badge-negative">Bearish</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bollinger Bands Card */}
                <div className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-text-primary mb-1">Bollinger Bands</h3>
                      <p className="text-sm text-text-secondary">Volatility Indicator</p>
                    </div>
                    <div className="p-3 bg-accent-green/10 rounded-xl">
                      <Maximize2 size={24} className="text-accent-green" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Upper Band</span>
                      <span className="text-lg font-bold text-accent-red">
                        ${indicators.bollinger?.upper?.[indicators.bollinger.upper.length - 1]?.toFixed(2) || 'N/A'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Middle Band (SMA)</span>
                      <span className="text-lg font-bold text-text-primary">
                        ${indicators.bollinger?.middle?.[indicators.bollinger.middle.length - 1]?.toFixed(2) || 'N/A'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">Lower Band</span>
                      <span className="text-lg font-bold text-accent-green">
                        ${indicators.bollinger?.lower?.[indicators.bollinger.lower.length - 1]?.toFixed(2) || 'N/A'}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-background-tertiary">
                      <p className="text-xs text-text-tertiary">
                        Price approaching upper band suggests overbought, lower band suggests oversold
                      </p>
                    </div>
                  </div>
                </div>

                {/* Moving Averages Card */}
                <div className="card">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-text-primary mb-1">Moving Averages</h3>
                      <p className="text-sm text-text-secondary">SMA & EMA</p>
                    </div>
                    <div className="p-3 bg-accent-yellow/10 rounded-xl">
                      <ArrowUpDown size={24} className="text-accent-yellow" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">SMA (20)</span>
                      <span className="text-lg font-bold text-text-primary">
                        ${indicators.sma?.[indicators.sma.length - 1]?.toFixed(2) || 'N/A'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary">EMA (20)</span>
                      <span className="text-lg font-bold text-text-primary">
                        ${indicators.ema?.[indicators.ema.length - 1]?.toFixed(2) || 'N/A'}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-background-tertiary">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-background-tertiary rounded-lg p-2">
                          <div className="text-text-tertiary mb-1">SMA</div>
                          <div className="text-text-primary">Simple Moving Average</div>
                        </div>
                        <div className="bg-background-tertiary rounded-lg p-2">
                          <div className="text-text-tertiary mb-1">EMA</div>
                          <div className="text-text-primary">Exponential Moving Average</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chart with Indicators Overlay */}
              <div className="card">
                <h3 className="text-xl font-bold text-text-primary mb-4">
                  Price Chart with Indicators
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
                <Activity size={48} className="text-text-tertiary mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-text-primary mb-2">No Indicators Available</h3>
                <p className="text-text-secondary">Try selecting a different symbol or check back later.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
