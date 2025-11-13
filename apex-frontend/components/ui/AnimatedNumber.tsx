'use client'

import { useEffect, useRef } from 'react'
import CountUp from 'react-countup'
import { motion } from 'framer-motion'

interface AnimatedNumberProps {
  value: number
  prefix?: string
  suffix?: string
  decimals?: number
  duration?: number
  className?: string
}

export function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  decimals = 2,
  duration = 2,
  className = ''
}: AnimatedNumberProps) {
  const prevValue = useRef(value)

  useEffect(() => {
    prevValue.current = value
  }, [value])

  return (
    <motion.div
      initial={{ scale: 1 }}
      animate={{ scale: [1, 1.1, 1] }}
      transition={{ duration: 0.3 }}
      key={value}
      className={className}
    >
      <CountUp
        start={prevValue.current}
        end={value}
        duration={duration}
        decimals={decimals}
        prefix={prefix}
        suffix={suffix}
        separator=","
      />
    </motion.div>
  )
}
