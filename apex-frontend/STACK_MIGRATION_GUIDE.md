# 🚀 APEX QUANTUM ULTRA - Stack Migration Guide

## Obecna Architektura (Hybrydowa)

```
┌─────────────────────────────────────────┐
│   Next.js 14 Frontend (Port 3000)      │
│   - Stakent-style dark UI              │
│   - Lightweight Charts (TradingView)    │
│   - React 18 + TypeScript              │
│   - Zustand state management           │
│   - Socket.IO WebSocket client         │
└──────────────┬──────────────────────────┘
               │ HTTP REST + WebSocket
┌──────────────▼──────────────────────────┐
│   Python/FastAPI Backend (Port 8000)   │
│   - ML Models (zachowane!)              │
│   - Technical Indicators                │
│   - Exchange Integrations (MEXC)        │
│   - PostgreSQL Database                 │
└─────────────────────────────────────────┘
```

## ✅ Co Jest Zachowane (Python Backend)

1. **ML Models** (`ml_models.py`)
   - PricePredictor
   - PatternRecognizer
   - TrendAnalyzer

2. **Technical Indicators** (`technical_indicators.py`)
   - RSI, MACD, Bollinger Bands, etc.

3. **Exchange Manager** (`exchanges.py`)
   - MEXC integration
   - Real-time price feeds

4. **Sentiment Analysis** (`sentiment_analysis.py`)
   - Twitter, Reddit, News

5. **All API Endpoints** (Port 8000)
   - `/api/v1/ml/predict/{symbol}`
   - `/api/v1/indicators/{symbol}`
   - `/api/v1/chart/{symbol}`
   - `/api/v1/sentiment/{symbol}`
   - etc.

## 🆕 Co Dodajemy (Next.js Frontend)

### 1. Design System (Stakent-style)

```typescript
// lib/design-tokens.ts
export const colors = {
  background: {
    primary: '#0A0B0D',      // Główne tło
    secondary: '#141518',    // Panele
    tertiary: '#1E1F24',     // Karty
  },
  accent: {
    purple: '#B794F6',       // Primary accent
    blue: '#6B8AFF',         // Charts
    green: '#34D399',        // Positive
    red: '#F87171',          // Negative
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#9CA3AF',
    tertiary: '#6B7280',
  }
}
```

### 2. Folder Structure

```
/apex-frontend/
├── /app/                        # Next.js 14 App Router
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Dashboard (główna strona)
│   ├── globals.css             # Global styles
│   └── /api/                   # Next.js API routes (proxy)
│       └── /proxy/
│           └── [...path].ts    # Proxy do Python API
│
├── /components/
│   ├── /ui/                    # Base UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   └── Badge.tsx
│   │
│   ├── /charts/                # Chart components
│   │   ├── TradingViewChart.tsx    # Lightweight Charts
│   │   ├── MiniSparkline.tsx       # Small charts w kartach
│   │   └── PriceChart.tsx
│   │
│   ├── /dashboard/             # Dashboard-specific
│   │   ├── Sidebar.tsx
│   │   ├── TopNav.tsx
│   │   ├── StakingCard.tsx
│   │   └── ActiveStakings.tsx
│   │
│   └── /tables/                # Virtual tables
│       └── VirtualTable.tsx    # React Virtual
│
├── /lib/
│   ├── /api/                   # API client
│   │   ├── client.ts           # Axios/Fetch client
│   │   └── endpoints.ts        # API endpoints
│   │
│   ├── /store/                 # Zustand stores
│   │   ├── useMarketStore.ts   # Market data
│   │   ├── useUIStore.ts       # UI state
│   │   └── useAuthStore.ts     # Auth state
│   │
│   ├── /websocket/             # WebSocket manager
│   │   └── socket.ts           # Socket.IO client
│   │
│   └── /utils/
│       ├── formatters.ts       # Number/date formatters
│       └── design-tokens.ts    # Design system
│
└── /public/
    └── /icons/                 # Custom icons
```

### 3. Kluczowe Dependencies

```json
{
  "dependencies": {
    // Core
    "next": "14.1.0",
    "react": "18.2.0",
    "typescript": "5.3.3",

    // State & Data
    "zustand": "4.4.7",                    // State management
    "@tanstack/react-query": "5.17.0",     // API caching
    "valtio": "1.12.1",                    // Reactive state

    // Charts & Viz
    "lightweight-charts": "4.1.1",         // TradingView charts
    "d3": "7.8.5",                         // Custom visualizations

    // Real-time
    "socket.io-client": "4.6.0",          // WebSockets

    // UI
    "tailwindcss": "3.4.0",               // Styling
    "lucide-react": "0.309.0",            // Icons
    "framer-motion": "10.18.0",           // Animations

    // Performance
    "@tanstack/react-virtual": "3.0.1",   // Virtual scrolling

    // Utils
    "decimal.js": "10.4.3",               // Precision math
    "date-fns": "3.0.6"                   // Date formatting
  }
}
```

## 📝 Implementacja Krok Po Kroku

### Krok 1: Instalacja Dependencies

```bash
cd apex-frontend
npm install
```

### Krok 2: Konfiguracja Tailwind (Stakent Colors)

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: {
          primary: '#0A0B0D',
          secondary: '#141518',
          tertiary: '#1E1F24',
        },
        accent: {
          purple: '#B794F6',
          blue: '#6B8AFF',
          green: '#34D399',
          red: '#F87171',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#9CA3AF',
          tertiary: '#6B7280',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
```

### Krok 3: API Client (Połączenie z Python)

```typescript
// lib/api/client.ts
import axios from 'axios'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// API Methods
export const api = {
  // ML Predictions
  getPredictions: (symbol: string, timeframe = '1h', limit = 200) =>
    apiClient.get(`/api/v1/ml/predict/${symbol}`, { params: { timeframe, limit } }),

  // Market Data
  getMarketPrices: () =>
    apiClient.get('/api/v1/market/prices'),

  // Chart Data
  getChartData: (symbol: string, timeframe = '1h', limit = 100) =>
    apiClient.get(`/api/v1/chart/${symbol}`, { params: { timeframe, limit } }),

  // Technical Indicators
  getIndicators: (symbol: string, timeframe = '1h', limit = 100) =>
    apiClient.get(`/api/v1/indicators/${symbol}`, { params: { timeframe, limit } }),

  // Sentiment
  getSentiment: (symbol: string) =>
    apiClient.get(`/api/v1/sentiment/${symbol}`),
}
```

### Krok 4: Zustand Store (Market Data)

```typescript
// lib/store/useMarketStore.ts
import { create } from 'zustand'
import { api } from '../api/client'

interface MarketPrice {
  symbol: string
  price: number
  change_24h: number
  volume: number
}

interface MarketStore {
  prices: Record<string, MarketPrice>
  isLoading: boolean
  error: string | null
  fetchPrices: () => Promise<void>
}

export const useMarketStore = create<MarketStore>((set) => ({
  prices: {},
  isLoading: false,
  error: null,

  fetchPrices: async () => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.getMarketPrices()
      const pricesMap: Record<string, MarketPrice> = {}

      Object.entries(data.prices).forEach(([symbol, priceData]: [string, any]) => {
        pricesMap[symbol] = {
          symbol,
          price: priceData.price,
          change_24h: priceData.change_24h,
          volume: priceData.volume,
        }
      })

      set({ prices: pricesMap, isLoading: false })
    } catch (error) {
      set({ error: 'Failed to fetch prices', isLoading: false })
    }
  },
}))
```

### Krok 5: WebSocket Client

```typescript
// lib/websocket/socket.ts
import { io, Socket } from 'socket.io-client'

const SOCKET_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000'

class WebSocketManager {
  private socket: Socket | null = null
  private listeners: Map<string, Set<Function>> = new Map()

  connect() {
    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    })

    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected')
    })

    this.socket.on('price_update', (data) => {
      this.emit('prices', data)
    })

    return this
  }

  subscribe(channel: string, callback: Function) {
    if (!this.listeners.has(channel)) {
      this.listeners.set(channel, new Set())
    }
    this.listeners.get(channel)!.add(callback)
  }

  unsubscribe(channel: string, callback: Function) {
    this.listeners.get(channel)?.delete(callback)
  }

  private emit(channel: string, data: any) {
    this.listeners.get(channel)?.forEach(cb => cb(data))
  }

  disconnect() {
    this.socket?.disconnect()
  }
}

export const wsManager = new WebSocketManager()
```

### Krok 6: Dashboard Layout (Stakent-style)

```typescript
// app/layout.tsx
import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'APEX QUANTUM ULTRA - Trading Terminal',
  description: 'Professional crypto trading platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-background-primary text-text-primary`}>
        {children}
      </body>
    </html>
  )
}
```

## 🎨 Stakent UI Components

### StakingCard Component

```typescript
// components/dashboard/StakingCard.tsx
import { TrendingUp, TrendingDown } from 'lucide-react'
import { MiniSparkline } from '../charts/MiniSparkline'

interface StakingCardProps {
  symbol: string
  name: string
  apr: number
  change: number
  chartData: number[]
  logo: string
}

export function StakingCard({ symbol, name, apr, change, chartData, logo }: StakingCardProps) {
  const isPositive = change >= 0

  return (
    <div className="bg-background-secondary rounded-2xl p-6 border border-background-tertiary hover:border-accent-purple/30 transition-all cursor-pointer">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-accent-purple/10 flex items-center justify-center">
            {logo}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-text-primary">{name}</h3>
            <p className="text-sm text-text-tertiary">{symbol}</p>
          </div>
        </div>
        <button className="p-2 hover:bg-background-tertiary rounded-lg transition">
          ↗
        </button>
      </div>

      {/* APR */}
      <div className="mb-4">
        <p className="text-sm text-text-secondary mb-1">Reward Rate</p>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-text-primary">{apr.toFixed(2)}%</span>
          <span className={`flex items-center gap-1 text-sm ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
            {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {Math.abs(change).toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Chart */}
      <MiniSparkline
        data={chartData}
        color={isPositive ? '#34D399' : '#F87171'}
        height={60}
      />
    </div>
  )
}
```

### TradingViewChart Component

```typescript
// components/charts/TradingViewChart.tsx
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
    volume: number
  }>
}

export function TradingViewChart({ data }: ChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)

  useEffect(() => {
    if (!chartContainerRef.current) return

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
      height: 400,
    })

    // Create candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#34D399',
      downColor: '#F87171',
      borderVisible: false,
      wickUpColor: '#34D399',
      wickDownColor: '#F87171',
    })

    // Set data
    const formattedData = data.map(d => ({
      time: d.time / 1000, // Convert to seconds
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    }))

    candlestickSeries.setData(formattedData)

    chartRef.current = chart
    seriesRef.current = candlestickSeries

    // Cleanup
    return () => {
      chart.remove()
    }
  }, [data])

  return <div ref={chartContainerRef} className="w-full" />
}
```

## 🚀 Uruchomienie

### Terminal 1: Python Backend (Port 8000)
```bash
cd /Users/adrianstodolski/Dev/crypto
source venv/bin/activate
python apex_api.py
```

### Terminal 2: Next.js Frontend (Port 3000)
```bash
cd apex-frontend
npm run dev
```

### Dostęp:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 📊 Data Flow

```
User interacts with Next.js UI (Port 3000)
           ↓
Next.js makes API call to Python (Port 8000)
           ↓
Python processes request (ML models, indicators, etc.)
           ↓
Python returns JSON data
           ↓
Next.js updates UI (Zustand store + React Query cache)
           ↓
WebSocket pushes real-time updates
           ↓
UI updates automatically
```

## 🎯 Następne Kroki

1. ✅ Instalacja dependencies: `npm install`
2. ✅ Konfiguracja env variables (`.env.local`)
3. ✅ Implementacja podstawowych komponentów
4. ✅ Połączenie z Python API
5. ✅ Dodanie WebSocket real-time
6. ✅ Styling według Stakent design

## 🔧 Environment Variables

```env
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

---

**Status**: 🟢 Architektura zdefiniowana, gotowa do implementacji!
