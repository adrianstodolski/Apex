'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Activity, TrendingUp, TrendingDown, Users, Wallet, ArrowUpDown, Database, Shield, Zap } from 'lucide-react'

interface OnChainScores {
  onchain_health: number
  accumulation: number
  momentum: number
  risk: number
}

interface OnChainMetrics {
  symbol: string
  chain: string
  price_usd: number
  market_cap: number
  scores: OnChainScores
  supply?: any
  holders?: any
  network?: any
  exchange_flow?: any
  timestamp: string
}

export default function OnChainMetricsPage() {
  const [selectedSymbol, setSelectedSymbol] = useState('bitcoin')
  const [selectedChain, setSelectedChain] = useState('bitcoin')
  const [metrics, setMetrics] = useState<OnChainMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('overview')

  const symbols = [
    { id: 'bitcoin', name: 'Bitcoin', chain: 'bitcoin', icon: '₿' },
    { id: 'ethereum', name: 'Ethereum', chain: 'ethereum', icon: 'Ξ' },
    { id: 'solana', name: 'Solana', chain: 'solana', icon: '◎' }
  ]

  const categories = [
    { id: 'overview', name: 'Overview', icon: Activity },
    { id: 'supply', name: 'Supply', icon: Database },
    { id: 'holders', name: 'Holders', icon: Users },
    { id: 'network', name: 'Network', icon: Activity },
    { id: 'exchange-flow', name: 'Exchange Flow', icon: ArrowUpDown },
    { id: 'defi', name: 'DeFi', icon: Zap }
  ]

  useEffect(() => {
    fetchMetrics()
  }, [selectedSymbol, selectedChain])

  const fetchMetrics = async () => {
    setLoading(true)
    try {
      const response = await fetch(`http://localhost:8000/api/v1/onchain/${selectedSymbol}?chain=${selectedChain}`)
      if (response.ok) {
        const data = await response.json()
        setMetrics(data)
      }
    } catch (error) {
      console.error('Error fetching on-chain metrics:', error)
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-400'
    if (score >= 50) return 'text-yellow-400'
    if (score >= 30) return 'text-orange-400'
    return 'text-red-400'
  }

  const getScoreGradient = (score: number) => {
    if (score >= 70) return 'from-green-500/20 to-emerald-500/20'
    if (score >= 50) return 'from-yellow-500/20 to-amber-500/20'
    if (score >= 30) return 'from-orange-500/20 to-red-500/20'
    return 'from-red-500/20 to-rose-500/20'
  }

  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-blue-400 to-green-400 bg-clip-text text-transparent">
          🔗 On-Chain Metrics
        </h1>
        <p className="text-gray-400 text-lg">
          Comprehensive 1500+ on-chain metrics analysis
        </p>
      </motion.div>

      {/* Symbol Selector */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex gap-3">
            {symbols.map((symbol) => (
              <motion.button
                key={symbol.id}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSelectedSymbol(symbol.id)
                  setSelectedChain(symbol.chain)
                }}
                className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                  selectedSymbol === symbol.id
                    ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/30'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                <span className="text-2xl">{symbol.icon}</span>
                {symbol.name}
              </motion.button>
            ))}
          </div>

          <button
            onClick={fetchMetrics}
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-50"
          >
            {loading ? '⏳ Loading...' : '🔄 Refresh'}
          </button>
        </div>
      </GlassCard>

      {/* Category Tabs */}
      <GlassCard className="p-4">
        <div className="flex gap-2 overflow-x-auto">
          {categories.map((category) => {
            const Icon = category.icon
            return (
              <motion.button
                key={category.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveCategory(category.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeCategory === category.id
                    ? 'bg-gradient-to-r from-purple-500/30 to-blue-500/30 text-white border border-purple-500/50'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                {category.name}
              </motion.button>
            )
          })}
        </div>
      </GlassCard>

      {loading ? (
        <GlassCard className="p-12">
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-500/30 border-t-purple-500"></div>
            <p className="text-gray-400">Calculating 1500+ on-chain metrics...</p>
          </div>
        </GlassCard>
      ) : metrics ? (
        <>
          {/* Overview Scores */}
          {activeCategory === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {/* Health Score */}
              <GlassCard hover glow className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="text-gray-400 text-sm mb-1">On-Chain Health</div>
                    <div className={`text-4xl font-bold ${getScoreColor(metrics.scores.onchain_health)}`}>
                      <AnimatedNumber value={metrics.scores.onchain_health} decimals={1} />
                    </div>
                  </div>
                  <Shield className={`w-10 h-10 ${getScoreColor(metrics.scores.onchain_health)}`} />
                </div>
                <div className="relative h-3 bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metrics.scores.onchain_health}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className={`absolute top-0 left-0 h-full bg-gradient-to-r ${getScoreGradient(metrics.scores.onchain_health)} rounded-full`}
                  />
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  {metrics.scores.onchain_health >= 70 ? 'Excellent' :
                   metrics.scores.onchain_health >= 50 ? 'Good' :
                   metrics.scores.onchain_health >= 30 ? 'Fair' : 'Poor'}
                </div>
              </GlassCard>

              {/* Accumulation Score */}
              <GlassCard hover glow className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="text-gray-400 text-sm mb-1">Accumulation</div>
                    <div className={`text-4xl font-bold ${getScoreColor(metrics.scores.accumulation)}`}>
                      <AnimatedNumber value={metrics.scores.accumulation} decimals={1} />
                    </div>
                  </div>
                  <Wallet className={`w-10 h-10 ${getScoreColor(metrics.scores.accumulation)}`} />
                </div>
                <div className="relative h-3 bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metrics.scores.accumulation}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.1 }}
                    className={`absolute top-0 left-0 h-full bg-gradient-to-r ${getScoreGradient(metrics.scores.accumulation)} rounded-full`}
                  />
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  {metrics.scores.accumulation >= 70 ? 'Strong Accumulation' :
                   metrics.scores.accumulation >= 50 ? 'Moderate' : 'Distribution'}
                </div>
              </GlassCard>

              {/* Momentum Score */}
              <GlassCard hover glow className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="text-gray-400 text-sm mb-1">Momentum</div>
                    <div className={`text-4xl font-bold ${getScoreColor(metrics.scores.momentum)}`}>
                      <AnimatedNumber value={metrics.scores.momentum} decimals={1} />
                    </div>
                  </div>
                  <TrendingUp className={`w-10 h-10 ${getScoreColor(metrics.scores.momentum)}`} />
                </div>
                <div className="relative h-3 bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metrics.scores.momentum}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                    className={`absolute top-0 left-0 h-full bg-gradient-to-r ${getScoreGradient(metrics.scores.momentum)} rounded-full`}
                  />
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  {metrics.scores.momentum >= 70 ? 'Strong Bullish' :
                   metrics.scores.momentum >= 50 ? 'Moderate' : 'Bearish'}
                </div>
              </GlassCard>

              {/* Risk Score */}
              <GlassCard hover glow className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="text-gray-400 text-sm mb-1">Risk Level</div>
                    <div className={`text-4xl font-bold ${getScoreColor(100 - metrics.scores.risk)}`}>
                      <AnimatedNumber value={metrics.scores.risk} decimals={1} />
                    </div>
                  </div>
                  <TrendingDown className={`w-10 h-10 ${getScoreColor(100 - metrics.scores.risk)}`} />
                </div>
                <div className="relative h-3 bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metrics.scores.risk}%` }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                    className={`absolute top-0 left-0 h-full bg-gradient-to-r ${getScoreGradient(100 - metrics.scores.risk)} rounded-full`}
                  />
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  {metrics.scores.risk >= 70 ? 'Very High Risk' :
                   metrics.scores.risk >= 50 ? 'High Risk' :
                   metrics.scores.risk >= 30 ? 'Moderate Risk' : 'Low Risk'}
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* Supply Metrics */}
          {activeCategory === 'supply' && metrics.supply && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Circulating Supply</div>
                <div className="text-3xl font-bold text-white">
                  <AnimatedNumber value={metrics.supply.circulating_supply} decimals={0} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Total Supply</div>
                <div className="text-3xl font-bold text-white">
                  <AnimatedNumber value={metrics.supply.total_supply} decimals={0} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Max Supply</div>
                <div className="text-3xl font-bold text-white">
                  {metrics.supply.max_supply ? (
                    <AnimatedNumber value={metrics.supply.max_supply} decimals={0} />
                  ) : (
                    'Unlimited ∞'
                  )}
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Liquid Supply %</div>
                <div className="text-3xl font-bold text-blue-400">
                  <AnimatedNumber value={metrics.supply.liquid_supply_pct} decimals={2} suffix="%" />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Stock-to-Flow</div>
                <div className="text-3xl font-bold text-purple-400">
                  <AnimatedNumber value={metrics.supply.stock_to_flow} decimals={2} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Inflation Rate</div>
                <div className="text-3xl font-bold text-yellow-400">
                  <AnimatedNumber value={metrics.supply.inflation_rate_annual} decimals={2} suffix="%" />
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* Holders Metrics */}
          {activeCategory === 'holders' && metrics.holders && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Total Holders</div>
                <div className="text-3xl font-bold text-white">
                  <AnimatedNumber value={metrics.holders.total_holders} decimals={0} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">New Holders (24h)</div>
                <div className="text-3xl font-bold text-green-400">
                  +<AnimatedNumber value={metrics.holders.new_holders_24h} decimals={0} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Holder Growth (30d)</div>
                <div className="text-3xl font-bold text-blue-400">
                  <AnimatedNumber value={metrics.holders.holder_growth_rate_30d} decimals={2} suffix="%" />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Whale Count</div>
                <div className="text-3xl font-bold text-purple-400">
                  <AnimatedNumber value={metrics.holders.whale_count} decimals={0} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Top 10 Concentration</div>
                <div className="text-3xl font-bold text-orange-400">
                  <AnimatedNumber value={metrics.holders.holder_concentration_top_10} decimals={2} suffix="%" />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Active Holders (24h)</div>
                <div className="text-3xl font-bold text-yellow-400">
                  <AnimatedNumber value={metrics.holders.active_holders_24h} decimals={0} />
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* Network Metrics */}
          {activeCategory === 'network' && metrics.network && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Active Addresses (24h)</div>
                <div className="text-3xl font-bold text-white">
                  <AnimatedNumber value={metrics.network.active_addresses_24h} decimals={0} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Transactions (24h)</div>
                <div className="text-3xl font-bold text-blue-400">
                  <AnimatedNumber value={metrics.network.transaction_count_24h} decimals={0} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">TX Volume (24h)</div>
                <div className="text-3xl font-bold text-green-400">
                  $<AnimatedNumber value={metrics.network.transaction_volume_24h} decimals={0} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">NVT Ratio</div>
                <div className="text-3xl font-bold text-purple-400">
                  <AnimatedNumber value={metrics.network.nvt_ratio} decimals={2} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Network Health</div>
                <div className="text-3xl font-bold text-yellow-400">
                  <AnimatedNumber value={metrics.network.network_health_score} decimals={1} />
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="text-gray-400 text-sm mb-2">Fees (24h)</div>
                <div className="text-3xl font-bold text-orange-400">
                  $<AnimatedNumber value={metrics.network.fees_usd_24h} decimals={0} />
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* Additional Info */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-400 mb-1">Last Updated</div>
                <div className="text-white font-medium">
                  {new Date(metrics.timestamp).toLocaleString()}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-400 mb-1">Data Source</div>
                <div className="text-white font-medium">
                  APEX Quantum Ultra
                </div>
              </div>
            </div>
          </GlassCard>
        </>
      ) : (
        <GlassCard className="p-12">
          <div className="text-center text-gray-400">
            No data available. Try selecting a different symbol.
          </div>
        </GlassCard>
      )}
    </div>
  )
}
