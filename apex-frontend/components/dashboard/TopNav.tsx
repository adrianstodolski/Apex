'use client'

import { Search, Bell, Settings, ChevronDown } from 'lucide-react'
import { useMarketStore } from '@/lib/store/useMarketStore'

export function TopNav() {
  const { isLive } = useMarketStore()

  return (
    <div className="bg-background-secondary border-b border-background-tertiary px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side - Filters */}
        <div className="flex items-center gap-4">
          {/* Live Indicator */}
          {isLive && (
            <div className="flex items-center gap-2 bg-accent-green/10 border border-accent-green/30 px-4 py-2 rounded-xl">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-green opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-green"></span>
              </span>
              <span className="text-sm font-medium text-accent-green">Live</span>
            </div>
          )}
          <div className="flex items-center gap-2 bg-background-tertiary px-4 py-2 rounded-xl">
            <span className="text-sm text-text-secondary">Recommended coins</span>
            <ChevronDown size={16} className="text-text-tertiary" />
          </div>

          <div className="flex items-center gap-2 bg-background-tertiary px-4 py-2 rounded-xl">
            <span className="text-sm text-text-secondary">24H</span>
            <ChevronDown size={16} className="text-text-tertiary" />
          </div>

          <div className="flex items-center gap-2 bg-background-tertiary px-4 py-2 rounded-xl">
            <span className="text-sm text-text-secondary">3 Assets</span>
          </div>

          <div className="flex items-center gap-2 bg-background-tertiary px-4 py-2 rounded-xl">
            <span className="text-sm text-text-secondary">Proof of Stake</span>
            <ChevronDown size={16} className="text-text-tertiary" />
          </div>

          <div className="flex items-center gap-2 bg-background-tertiary px-4 py-2 rounded-xl">
            <span className="text-sm text-text-secondary">Desc</span>
            <ChevronDown size={16} className="text-text-tertiary" />
          </div>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="text"
              placeholder="Search assets..."
              className="bg-background-tertiary border border-background-tertiary focus:border-accent-purple/50 rounded-xl pl-10 pr-4 py-2 text-sm text-text-primary placeholder:text-text-tertiary outline-none transition w-64"
            />
          </div>

          {/* Deposit Button */}
          <button className="bg-accent-purple hover:bg-accent-purple/90 text-white px-6 py-2 rounded-xl text-sm font-medium transition">
            Deposit
          </button>

          {/* Notifications */}
          <button className="relative p-2 hover:bg-background-tertiary rounded-xl transition">
            <Bell size={20} className="text-text-secondary" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-accent-red rounded-full"></span>
          </button>

          {/* Settings */}
          <button className="p-2 hover:bg-background-tertiary rounded-xl transition">
            <Settings size={20} className="text-text-secondary" />
          </button>
        </div>
      </div>
    </div>
  )
}
