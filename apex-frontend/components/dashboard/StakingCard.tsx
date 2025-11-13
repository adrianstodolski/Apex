'use client'

import { TrendingUp, TrendingDown, ArrowUpRight } from 'lucide-react'
import { MiniSparkline } from '../charts/MiniSparkline'

interface StakingCardProps {
  symbol: string
  name: string
  apr?: number
  price: number
  change: number
  chartData?: number[]
  logo: React.ReactNode
}

export function StakingCard({
  symbol,
  name,
  apr,
  price,
  change,
  chartData = [],
  logo
}: StakingCardProps) {
  const isPositive = change >= 0

  return (
    <div className="bg-background-secondary rounded-2xl p-6 border border-background-tertiary hover:border-accent-purple/30 transition-all cursor-pointer group">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-accent-purple/10 flex items-center justify-center text-2xl">
            {logo}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-text-primary">{name}</h3>
            <p className="text-sm text-text-tertiary">{symbol}</p>
          </div>
        </div>
        <button className="p-2 hover:bg-background-tertiary rounded-lg transition opacity-0 group-hover:opacity-100">
          <ArrowUpRight size={20} className="text-text-secondary" />
        </button>
      </div>

      {/* Price/APR */}
      <div className="mb-4">
        {apr !== undefined ? (
          <>
            <p className="text-sm text-text-secondary mb-1">Reward Rate</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-text-primary">{apr.toFixed(2)}%</span>
              <span className={`flex items-center gap-1 text-sm ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
                {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                {Math.abs(change).toFixed(2)}%
              </span>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-text-secondary mb-1">Current Price</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-text-primary">
                ${price.toLocaleString()}
              </span>
              <span className={`flex items-center gap-1 text-sm ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
                {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                {change >= 0 ? '+' : ''}{change.toFixed(2)}%
              </span>
            </div>
          </>
        )}
      </div>

      {/* Proof of Stake Badge (optional) */}
      {apr !== undefined && (
        <div className="mb-4">
          <span className="bg-accent-purple/10 text-accent-purple px-3 py-1 rounded-lg text-xs font-medium">
            Proof of Stake
          </span>
        </div>
      )}

      {/* Chart */}
      {chartData.length > 0 && (
        <MiniSparkline
          data={chartData}
          color={isPositive ? '#34D399' : '#F87171'}
          height={60}
        />
      )}
    </div>
  )
}
