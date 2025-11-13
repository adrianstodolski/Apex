'use client'

import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react'
import { AnimatedNumber } from '../ui/AnimatedNumber'
import { GlassCard } from '../ui/GlassCard'
import { MiniSparkline } from '../charts/MiniSparkline'

interface EpicStakingCardProps {
  symbol: string
  name: string
  price: number
  change: number
  apr?: number
  chartData: number[]
  logo: React.ReactNode
}

export function EpicStakingCard({
  symbol,
  name,
  price,
  change,
  apr,
  chartData,
  logo
}: EpicStakingCardProps) {
  const isPositive = change >= 0
  const gradient = isPositive ? 'green' : 'none'

  return (
    <GlassCard hover glow gradient={gradient} className="group relative overflow-hidden">
      <div className="p-6">
        {/* Header with Logo */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <motion.div
              className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl font-bold shadow-lg
                ${symbol === 'BTC' ? 'bg-gradient-to-br from-accent-yellow to-accent-orange' : ''}
                ${symbol === 'ETH' ? 'bg-gradient-to-br from-accent-blue to-accent-purple' : ''}
                ${symbol === 'SOL' ? 'bg-gradient-to-br from-accent-purple to-accent-blue' : ''}
              `}
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              {logo}
            </motion.div>
            <div>
              <h3 className="text-lg font-bold text-text-primary">{name}</h3>
              <p className="text-sm text-text-tertiary">{symbol}</p>
            </div>
          </div>

          {/* APR Badge */}
          {apr && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              className="px-3 py-1 rounded-lg bg-accent-purple/20 border border-accent-purple/40 backdrop-blur-sm"
            >
              <span className="text-xs font-semibold text-accent-purple">
                {apr}% APR
              </span>
            </motion.div>
          )}
        </div>

        {/* Price */}
        <div className="mb-3">
          <AnimatedNumber
            value={price}
            prefix="$"
            decimals={2}
            className="text-3xl font-bold text-text-primary"
          />
        </div>

        {/* Change */}
        <div className="flex items-center gap-2 mb-4">
          <motion.div
            className={`flex items-center gap-1 px-2 py-1 rounded-lg backdrop-blur-sm
              ${isPositive
                ? 'bg-accent-green/20 text-accent-green border border-accent-green/30'
                : 'bg-accent-red/20 text-accent-red border border-accent-red/30'
              }`}
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
          >
            {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span className="text-sm font-semibold">
              {isPositive ? '+' : ''}{change.toFixed(2)}%
            </span>
          </motion.div>
          <span className="text-xs text-text-tertiary">24h</span>
        </div>

        {/* Sparkline Chart */}
        <div className="relative h-16 -mx-2">
          <MiniSparkline
            data={chartData}
            color={isPositive ? '#34D399' : '#F87171'}
            height={64}
          />
        </div>

        {/* Hover Action */}
        <motion.div
          className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-background-secondary/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          initial={{ y: 20 }}
          whileHover={{ y: 0 }}
        >
          <button className="w-full flex items-center justify-between px-4 py-2 bg-accent-purple/20 hover:bg-accent-purple/30 border border-accent-purple/40 rounded-lg text-accent-purple font-medium transition-all">
            <span>View Details</span>
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>

      {/* Animated border gradient */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <div className="absolute inset-0 rounded-2xl border-2 border-transparent bg-gradient-to-r from-accent-purple via-accent-blue to-accent-purple bg-clip-padding"></div>
      </div>
    </GlassCard>
  )
}
