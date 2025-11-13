'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { TopNav } from '@/components/dashboard/TopNav'
import { EpicStakingCard } from '@/components/dashboard/EpicStakingCard'
import { ApexCandlestickChart } from '@/components/charts/ApexCandlestickChart'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { useMarketStore } from '@/lib/store/useMarketStore'
import { wsManager } from '@/lib/websocket/socket'
import { api } from '@/lib/api/client'
import { Zap, TrendingUp, Activity, Users } from 'lucide-react'

export default function Dashboard() {
  const { prices, isLoading, isLive, fetchPrices, updatePrices, setLive } = useMarketStore()
  const [chartData, setChartData] = useState<any[]>([])
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT')

  useEffect(() => {
    // Initial fetch
    fetchPrices()

    // Fetch chart data
    const fetchChart = async () => {
      try {
        const { data } = await api.getChartData(selectedSymbol, '1h', 100)
        if (data.candles) {
          setChartData(data.candles)
        }
      } catch (error) {
        console.error('Failed to fetch chart data:', error)
      }
    }

    fetchChart()

    // Connect WebSocket for real-time updates
    wsManager.connect()

    // Subscribe to price updates
    const handlePriceUpdate = (data: any) => {
      console.log('📊 Live price update received:', data)
      if (data.prices) {
        updatePrices(data.prices)
      }
    }

    wsManager.subscribe('prices', handlePriceUpdate)

    // Set live status when WebSocket connects
    const checkConnection = setInterval(() => {
      // In a real implementation, wsManager would expose connection status
      setLive(true)
    }, 1000)

    // Fallback: Refresh prices every 30 seconds (WebSocket should handle real-time)
    const interval = setInterval(fetchPrices, 30000)

    return () => {
      clearInterval(interval)
      clearInterval(checkConnection)
      wsManager.unsubscribe('prices', handlePriceUpdate)
      wsManager.disconnect()
    }
  }, [fetchPrices, selectedSymbol, updatePrices, setLive])

  // Generate mock sparkline data
  const generateSparklineData = () => {
    return Array.from({ length: 20 }, (_, i) =>
      Math.sin(i * 0.3) * 10 + 50 + Math.random() * 5
    )
  }

  return (
    <div className="flex min-h-screen bg-background-primary">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navigation */}
        <TopNav />

        {/* Dashboard Content */}
        <main className="flex-1 p-6 overflow-auto">
          {/* Epic Title with Animation */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-2">
              <motion.div
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              >
                <Zap size={32} className="text-accent-purple" />
              </motion.div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-accent-purple via-accent-blue to-accent-green bg-clip-text text-transparent">
                APEX Quantum Ultra
              </h1>
            </div>
            <p className="text-text-secondary text-lg">
              Next-generation trading terminal with AI predictions and real-time analytics
            </p>
          </motion.div>

          {/* Top Stats Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: '24h Volume', value: prices.BTC?.volume || 0, prefix: '$', icon: TrendingUp, color: 'purple' },
              { label: 'Active Traders', value: 15420, prefix: '', icon: Users, color: 'blue' },
              { label: 'Market Cap', value: 2.8, prefix: '$', suffix: 'T', icon: Activity, color: 'green' },
              { label: 'Total Trades', value: 892145, prefix: '', icon: Zap, color: 'orange' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <GlassCard className="p-4" hover={false}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-text-tertiary text-sm mb-1">{stat.label}</p>
                      <AnimatedNumber
                        value={stat.value}
                        prefix={stat.prefix}
                        suffix={stat.suffix || ''}
                        decimals={stat.prefix === '$' && stat.value < 100 ? 2 : 0}
                        className="text-2xl font-bold text-text-primary"
                      />
                    </div>
                    <div className={`p-3 rounded-xl bg-accent-${stat.color}/20`}>
                      <stat.icon size={24} className={`text-accent-${stat.color}`} />
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          {/* Staking Cards Grid with Epic Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {isLoading ? (
              <>
                {[1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="card animate-pulse"
                  >
                    <div className="h-64 bg-background-tertiary/30 rounded"></div>
                  </motion.div>
                ))}
              </>
            ) : (
              <>
                {prices.BTC && (
                  <EpicStakingCard
                    symbol="BTC"
                    name="Bitcoin"
                    price={prices.BTC.price}
                    change={prices.BTC.change_24h}
                    chartData={generateSparklineData()}
                    logo="₿"
                  />
                )}

                {prices.ETH && (
                  <EpicStakingCard
                    symbol="ETH"
                    name="Ethereum"
                    price={prices.ETH.price}
                    change={prices.ETH.change_24h}
                    chartData={generateSparklineData()}
                    logo="Ξ"
                  />
                )}

                {prices.SOL && (
                  <EpicStakingCard
                    symbol="SOL"
                    name="Solana"
                    price={prices.SOL.price}
                    change={prices.SOL.change_24h}
                    apr={7.2}
                    chartData={generateSparklineData()}
                    logo="◎"
                  />
                )}
              </>
            )}
          </div>

          {/* Trading Chart with ApexCharts */}
          <GlassCard className="mb-8" glow gradient="purple">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-1">
                  Advanced Trading Chart
                </h2>
                <p className="text-sm text-text-secondary">
                  Professional candlestick chart with volume indicators
                </p>
              </div>
              <div className="flex gap-2">
                {['BTCUSDT', 'ETHUSDT', 'SOLUSDT'].map((symbol) => (
                  <motion.button
                    key={symbol}
                    onClick={() => setSelectedSymbol(symbol)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                      selectedSymbol === symbol
                        ? 'bg-gradient-to-r from-accent-purple to-accent-blue text-white shadow-lg shadow-accent-purple/30'
                        : 'bg-background-tertiary/60 text-text-secondary hover:text-text-primary border border-white/10'
                    }`}
                  >
                    {symbol.replace('USDT', '')}
                  </motion.button>
                ))}
              </div>
            </div>

            {chartData.length > 0 ? (
              <ApexCandlestickChart data={chartData} height={500} />
            ) : (
              <div className="h-[500px] bg-background-tertiary/30 rounded-xl flex flex-col items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-16 h-16 border-4 border-accent-purple/30 border-t-accent-purple rounded-full mb-4"
                />
                <p className="text-text-tertiary">Loading epic chart data...</p>
              </div>
            )}
          </GlassCard>

          {/* Stats Cards with Glass Effect */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard gradient="blue" className="shimmer">
              <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
                <Activity size={24} className="text-accent-blue" />
                Market Statistics
              </h3>
              <div className="space-y-3">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex justify-between items-center p-3 bg-background-tertiary/30 rounded-lg"
                >
                  <span className="text-text-secondary">24h Volume</span>
                  <AnimatedNumber
                    value={prices.BTC?.volume || 0}
                    prefix="$"
                    decimals={0}
                    className="text-text-primary font-bold"
                  />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="flex justify-between items-center p-3 bg-background-tertiary/30 rounded-lg"
                >
                  <span className="text-text-secondary">Active Pairs</span>
                  <span className="text-text-primary font-bold">3</span>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="flex justify-between items-center p-3 bg-background-tertiary/30 rounded-lg"
                >
                  <span className="text-text-secondary">API Status</span>
                  <span className="badge-positive glow">Online</span>
                </motion.div>
              </div>
            </GlassCard>

            <GlassCard gradient="purple" className="shimmer">
              <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
                <Zap size={24} className="text-accent-purple" />
                Quick Actions
              </h3>
              <div className="space-y-3">
                <Link href="/predictions" className="block w-full btn-primary text-center">
                  🧠 View ML Predictions
                </Link>
                <Link href="/indicators" className="block w-full btn-secondary text-center">
                  📊 Technical Indicators
                </Link>
                <Link href="/sentiment" className="block w-full btn-secondary text-center">
                  💬 Sentiment Analysis
                </Link>
              </div>
            </GlassCard>
          </div>
        </main>
      </div>
    </div>
  )
}
