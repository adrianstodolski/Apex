'use client'

import { LayoutDashboard, Brain, Activity, MessageCircle, Wallet, TrendingUp, Calculator, Database, Settings, User, Link as LinkIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
  { icon: Brain, label: 'ML Predictions', href: '/predictions' },
  { icon: Activity, label: 'Indicators', href: '/indicators' },
  { icon: MessageCircle, label: 'Sentiment', href: '/sentiment' },
  { icon: LinkIcon, label: 'On-Chain', href: '/onchain' },
  { icon: Wallet, label: 'Portfolio', href: '/portfolio' },
  { icon: TrendingUp, label: 'Trading', href: '/trading' },
  { icon: Calculator, label: 'Calculator', href: '/calculator' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-background-secondary border-r border-background-tertiary h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-background-tertiary">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent-purple rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-lg">A</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-text-primary">APEX</h1>
            <p className="text-xs text-text-tertiary">Quantum Ultra</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive
                  ? 'bg-accent-purple text-white'
                  : 'text-text-secondary hover:bg-background-tertiary hover:text-text-primary'
              }`}
            >
              <Icon size={20} />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-background-tertiary">
        <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-background-tertiary transition cursor-pointer">
          <div className="w-10 h-10 bg-accent-blue rounded-full flex items-center justify-center">
            <User size={20} className="text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-text-primary">User</p>
            <p className="text-xs text-text-tertiary">Premium Plan</p>
          </div>
          <Settings size={18} className="text-text-tertiary" />
        </div>
      </div>
    </aside>
  )
}
