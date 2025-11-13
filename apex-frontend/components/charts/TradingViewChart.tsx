'use client'

import { useEffect, useRef } from 'react'
import { createChart, IChartApi, ISeriesApi } from 'lightweight-charts'

interface ChartProps {
  data: Array<{
    time: number
    open: number
    high: number
    low: number
    close: number
    volume?: number
  }>
  height?: number
}

export function TradingViewChart({ data, height = 400 }: ChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)

  useEffect(() => {
    if (!chartContainerRef.current || !data || data.length === 0) return

    // Create chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: '#141518' },
        textColor: '#9CA3AF',
      },
      grid: {
        vertLines: { color: '#1E1F24' },
        horzLines: { color: '#1E1F24' },
      },
      width: chartContainerRef.current.clientWidth,
      height: height,
      rightPriceScale: {
        borderColor: '#1E1F24',
      },
      timeScale: {
        borderColor: '#1E1F24',
        timeVisible: true,
        secondsVisible: false,
      },
    })

    // Create candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#34D399',
      downColor: '#F87171',
      borderVisible: false,
      wickUpColor: '#34D399',
      wickDownColor: '#F87171',
    })

    // Format data (convert timestamp to seconds if needed)
    const formattedData = data
      .filter(d => d && d.time && d.open && d.high && d.low && d.close) // Filter out invalid data
      .map(d => ({
        time: (d.time > 10000000000 ? Math.floor(d.time / 1000) : d.time) as any,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
      }))
      .sort((a, b) => a.time - b.time) // Sort by time ascending

    if (formattedData.length > 0) {
      try {
        candlestickSeries.setData(formattedData as any)
        // Fit content only after data is set
        chart.timeScale().fitContent()
      } catch (error) {
        console.error('Error setting chart data:', error)
      }
    }

    chartRef.current = chart
    seriesRef.current = candlestickSeries

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        })
      }
    }

    window.addEventListener('resize', handleResize)

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize)
      chart.remove()
    }
  }, [data, height])

  return (
    <div
      ref={chartContainerRef}
      className="w-full bg-background-secondary rounded-xl overflow-hidden"
    />
  )
}
