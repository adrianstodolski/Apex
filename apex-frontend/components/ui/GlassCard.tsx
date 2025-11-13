'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface GlassCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  glow?: boolean
  gradient?: 'purple' | 'blue' | 'green' | 'orange' | 'none'
}

export function GlassCard({ children, className = '', hover = true, glow = false, gradient = 'none' }: GlassCardProps) {
  const gradients = {
    purple: 'from-accent-purple/20 via-transparent to-transparent',
    blue: 'from-accent-blue/20 via-transparent to-transparent',
    green: 'from-accent-green/20 via-transparent to-transparent',
    orange: 'from-accent-orange/20 via-transparent to-transparent',
    none: ''
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={hover ? { scale: 1.02, y: -5 } : {}}
      className={`
        relative overflow-hidden rounded-2xl
        bg-gradient-to-br ${gradients[gradient]}
        backdrop-blur-xl backdrop-saturate-150
        border border-white/10
        shadow-xl shadow-black/20
        ${glow ? 'shadow-accent-purple/20' : ''}
        ${className}
      `}
      style={{
        background: gradient !== 'none'
          ? `linear-gradient(135deg, rgba(183, 148, 246, 0.1) 0%, rgba(20, 21, 24, 0.8) 50%, rgba(10, 11, 13, 0.9) 100%)`
          : 'rgba(20, 21, 24, 0.6)'
      }}
    >
      {/* Glass reflection effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />

      {/* Animated border glow */}
      {glow && (
        <motion.div
          className="absolute inset-0 rounded-2xl"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(183, 148, 246, 0.3), transparent)',
          }}
          animate={{
            x: ['-100%', '200%'],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            repeatType: 'loop',
          }}
        />
      )}

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  )
}
