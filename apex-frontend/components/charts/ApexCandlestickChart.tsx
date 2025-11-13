'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { ApexOptions } from 'apexcharts'

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })

interface ChartData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume?: number
}

interface ApexCandlestickChartProps {
  data: ChartData[]
  height?: number
}

export function ApexCandlestickChart({ data, height = 500 }: ApexCandlestickChartProps) {
  const [series, setSeries] = useState<any[]>([])
  const [volumeSeries, setVolumeSeries] = useState<any[]>([])

  useEffect(() => {
    if (data && data.length > 0) {
      // Format data for ApexCharts
      const formattedData = data.map(d => ({
        x: new Date(d.time * 1000),
        y: [d.open, d.high, d.low, d.close]
      }))

      const formattedVolume = data.map(d => ({
        x: new Date(d.time * 1000),
        y: d.volume || 0
      }))

      setSeries([{ name: 'Price', data: formattedData }])
      setVolumeSeries([{ name: 'Volume', data: formattedVolume }])
    }
  }, [data])

  const options: ApexOptions = {
    chart: {
      type: 'candlestick',
      height: height * 0.7,
      background: 'transparent',
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800,
        animateGradually: {
          enabled: true,
          delay: 150
        },
        dynamicAnimation: {
          enabled: true,
          speed: 350
        }
      },
      toolbar: {
        show: true,
        tools: {
          download: true,
          selection: true,
          zoom: true,
          zoomin: true,
          zoomout: true,
          pan: true,
        },
        autoSelected: 'zoom'
      },
      zoom: {
        enabled: true,
        type: 'x',
        autoScaleYaxis: true
      }
    },
    theme: {
      mode: 'dark'
    },
    plotOptions: {
      candlestick: {
        colors: {
          upward: '#34D399',
          downward: '#F87171'
        },
        wick: {
          useFillColor: true
        }
      }
    },
    xaxis: {
      type: 'datetime',
      labels: {
        style: {
          colors: '#9CA3AF',
          fontSize: '12px'
        }
      },
      axisBorder: {
        show: true,
        color: '#1E1F24'
      },
      axisTicks: {
        show: true,
        color: '#1E1F24'
      }
    },
    yaxis: {
      tooltip: {
        enabled: true
      },
      labels: {
        style: {
          colors: '#9CA3AF',
          fontSize: '12px'
        },
        formatter: (value) => `$${value.toFixed(2)}`
      },
      opposite: true
    },
    grid: {
      borderColor: '#1E1F24',
      strokeDashArray: 4,
      xaxis: {
        lines: {
          show: true
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      }
    },
    tooltip: {
      enabled: true,
      theme: 'dark',
      style: {
        fontSize: '12px'
      },
      x: {
        format: 'dd MMM yyyy HH:mm'
      },
      y: {
        formatter: (value) => `$${value.toFixed(2)}`
      }
    }
  }

  const volumeOptions: ApexOptions = {
    chart: {
      type: 'bar',
      height: height * 0.3,
      background: 'transparent',
      toolbar: {
        show: false
      },
      brush: {
        enabled: true,
        target: 'candles'
      }
    },
    theme: {
      mode: 'dark'
    },
    plotOptions: {
      bar: {
        columnWidth: '80%',
        colors: {
          ranges: [{
            from: 0,
            to: Infinity,
            color: '#B794F6'
          }]
        }
      }
    },
    dataLabels: {
      enabled: false
    },
    xaxis: {
      type: 'datetime',
      labels: {
        show: false
      },
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    yaxis: {
      labels: {
        style: {
          colors: '#9CA3AF',
          fontSize: '10px'
        },
        formatter: (value) => {
          if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
          if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
          return value.toFixed(0)
        }
      }
    },
    grid: {
      borderColor: '#1E1F24',
      yaxis: {
        lines: {
          show: false
        }
      }
    },
    tooltip: {
      enabled: true,
      theme: 'dark',
      x: {
        format: 'dd MMM yyyy'
      }
    }
  }

  if (!series.length) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-purple"></div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <ReactApexChart
        options={options}
        series={series}
        type="candlestick"
        height={height * 0.7}
      />
      {volumeSeries.length > 0 && (
        <ReactApexChart
          options={volumeOptions}
          series={volumeSeries}
          type="bar"
          height={height * 0.3}
        />
      )}
    </div>
  )
}
