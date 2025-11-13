import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, TrendingDown, ChevronUp, ChevronDown, 
  ArrowUpRight, ArrowDownRight, AlertTriangle, Info,
  BarChart2, Activity, DollarSign, Hash, Percent,
  Clock, Lock, Settings, Grid3x3, Layers, Database,
  Eye, EyeOff, Terminal, Zap, Brain, Shield
} from 'lucide-react';

const ApexQuantumUltraProfessional = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTC');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1D');
  const [activePanel, setActivePanel] = useState('overview');
  const [colorGroup, setColorGroup] = useState('amber');
  const [dataView, setDataView] = useState('dense');
  
  // Real-time data simulation
  const [liveData, setLiveData] = useState({
    btc: { price: 48234.56, change: 2.34, volume: 1234567890, high: 48890.12, low: 47120.34 },
    eth: { price: 3156.78, change: -1.23, volume: 987654321, high: 3201.45, low: 3098.67 },
    sol: { price: 98.45, change: 5.67, volume: 456789012, high: 102.34, low: 94.12 }
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveData(prev => ({
        btc: { 
          ...prev.btc, 
          price: prev.btc.price * (1 + (Math.random() - 0.5) * 0.002),
          change: prev.btc.change + (Math.random() - 0.5) * 0.1
        },
        eth: { 
          ...prev.eth, 
          price: prev.eth.price * (1 + (Math.random() - 0.5) * 0.003),
          change: prev.eth.change + (Math.random() - 0.5) * 0.15
        },
        sol: { 
          ...prev.sol, 
          price: prev.sol.price * (1 + (Math.random() - 0.5) * 0.004),
          change: prev.sol.change + (Math.random() - 0.5) * 0.2
        }
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Professional number formatting
  const formatNumber = (num, decimals = 2) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(num);
  };

  const formatVolume = (num) => {
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toFixed(0);
  };

  // Order book data
  const orderBook = {
    bids: [
      { price: 48234.50, amount: 2.345, total: 113089.66 },
      { price: 48234.00, amount: 1.234, total: 59520.76 },
      { price: 48233.50, amount: 0.987, total: 47606.46 },
      { price: 48233.00, amount: 3.456, total: 166692.65 },
      { price: 48232.50, amount: 0.543, total: 26190.25 },
    ],
    asks: [
      { price: 48235.00, amount: 1.876, total: 90488.86 },
      { price: 48235.50, amount: 2.109, total: 101768.60 },
      { price: 48236.00, amount: 0.765, total: 36900.54 },
      { price: 48236.50, amount: 4.321, total: 208469.57 },
      { price: 48237.00, amount: 1.098, total: 52964.23 },
    ]
  };

  // Whale transactions
  const whaleTransactions = [
    { time: '14:32:01', type: 'BUY', amount: 125.45, price: 48234.56, value: 6052874.23, wallet: '0x742d...8943' },
    { time: '14:31:45', type: 'SELL', amount: 87.23, price: 48233.12, value: 4207353.94, wallet: '0x8f3a...2341' },
    { time: '14:31:12', type: 'BUY', amount: 234.67, price: 48232.00, value: 11317413.44, wallet: '0x1a2b...5678' },
    { time: '14:30:56', type: 'TRANSFER', amount: 567.89, price: 48231.00, value: 27381894.79, wallet: '0x9c8d...4567' },
    { time: '14:30:23', type: 'BUY', amount: 45.12, price: 48230.50, value: 2176160.16, wallet: '0x5e4f...9012' },
  ];

  // Technical indicators
  const indicators = [
    { name: 'RSI(14)', value: 67.45, signal: 'NEUTRAL' },
    { name: 'MACD', value: 234.56, signal: 'BUY' },
    { name: 'BB(20,2)', value: 48100, signal: 'SELL' },
    { name: 'EMA(50)', value: 47890.12, signal: 'BUY' },
    { name: 'SMA(200)', value: 46543.21, signal: 'BUY' },
    { name: 'STOCH(14,3,3)', value: 78.23, signal: 'OVERBOUGHT' },
  ];

  // ML Predictions
  const mlPredictions = [
    { model: 'LSTM', prediction: 49012.34, confidence: 87.3, signal: 'BUY' },
    { model: 'TRANSFORMER', prediction: 48890.12, confidence: 92.1, signal: 'BUY' },
    { model: 'GNN', prediction: 48567.89, confidence: 78.9, signal: 'HOLD' },
    { model: 'XGBOOST', prediction: 49234.56, confidence: 85.6, signal: 'STRONG_BUY' },
    { model: 'LIGHTGBM', prediction: 48987.65, confidence: 88.2, signal: 'BUY' },
    { model: 'ENSEMBLE', prediction: 49087.23, confidence: 94.5, signal: 'BUY' },
  ];

  // Portfolio metrics
  const portfolioMetrics = [
    { metric: 'Total Value', value: 1543234.56, change: 2.34 },
    { metric: 'Daily P&L', value: 34567.89, change: 12.45 },
    { metric: 'Sharpe Ratio', value: 2.34, change: 0.12 },
    { metric: 'Max Drawdown', value: -8.45, change: -0.34 },
    { metric: 'Win Rate', value: 67.89, change: 2.13 },
    { metric: 'Risk/Reward', value: 2.45, change: 0.08 },
  ];

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#FFFFFF] font-mono text-xs">
      {/* Header Bar */}
      <div className="h-8 bg-[#1A1D23] border-b border-[#2D3139] flex items-center justify-between px-2">
        <div className="flex items-center gap-4">
          <span className="text-[#FF9500] font-bold">APEX QUANTUM ULTRA</span>
          <span className="text-[#8B949E]">|</span>
          <span className="text-[#8B949E]">{new Date().toISOString().split('T')[0]}</span>
          <span className="text-[#8B949E]">{new Date().toLocaleTimeString()}</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-2 py-0.5 bg-[#2D3139] hover:bg-[#3A3F48] transition-colors">
            <Terminal className="w-3 h-3" />
          </button>
          <button className="px-2 py-0.5 bg-[#2D3139] hover:bg-[#3A3F48] transition-colors">
            <Settings className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main Toolbar */}
      <div className="h-10 bg-[#1A1D23] border-b border-[#2D3139] flex items-center px-2 gap-4">
        {/* Symbol Selector */}
        <div className="flex items-center gap-2">
          <select 
            value={selectedSymbol} 
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="bg-[#0D0D0D] border border-[#2D3139] px-2 py-1 text-[#FF9500] font-bold"
          >
            <option value="BTC">BTC-USD</option>
            <option value="ETH">ETH-USD</option>
            <option value="SOL">SOL-USD</option>
          </select>
        </div>

        {/* Timeframe Selector */}
        <div className="flex items-center">
          {['1M', '5M', '15M', '1H', '4H', '1D', '1W', '1MO'].map((tf) => (
            <button
              key={tf}
              onClick={() => setSelectedTimeframe(tf)}
              className={`px-2 py-1 border border-[#2D3139] ${
                selectedTimeframe === tf 
                  ? 'bg-[#FF9500] text-[#0D0D0D] font-bold' 
                  : 'bg-[#1A1D23] text-[#8B949E] hover:text-[#FFFFFF]'
              } transition-colors`}
            >
              {tf}
            </button>
          ))}
        </div>

        {/* View Mode */}
        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={() => setDataView(dataView === 'dense' ? 'normal' : 'dense')}
            className="px-2 py-1 bg-[#2D3139] hover:bg-[#3A3F48] transition-colors"
          >
            {dataView === 'dense' ? <Grid3x3 className="w-3 h-3" /> : <Layers className="w-3 h-3" />}
          </button>
          <span className="text-[#8B949E]">DENSITY: {dataView.toUpperCase()}</span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="flex h-[calc(100vh-80px)]">
        {/* Left Panel - Market Overview */}
        <div className="w-80 border-r border-[#2D3139] bg-[#1A1D23]">
          {/* Market Summary */}
          <div className="border-b border-[#2D3139] p-2">
            <div className="text-[#8B949E] mb-1">MARKET OVERVIEW</div>
            <div className="space-y-1">
              {Object.entries(liveData).map(([symbol, data]) => (
                <div key={symbol} className="flex items-center justify-between hover:bg-[#0D0D0D] px-1">
                  <span className="text-[#FF9500] font-bold">{symbol.toUpperCase()}</span>
                  <span className="text-[#FFFFFF] font-mono">{formatNumber(data.price)}</span>
                  <span className={data.change >= 0 ? 'text-[#2E865F]' : 'text-[#D32F2F]'}>
                    {data.change >= 0 ? '+' : ''}{data.change.toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Order Book */}
          <div className="border-b border-[#2D3139] p-2">
            <div className="text-[#8B949E] mb-1">ORDER BOOK</div>
            <div className="grid grid-cols-3 gap-0 text-[10px] mb-1">
              <span className="text-[#8B949E]">PRICE</span>
              <span className="text-[#8B949E] text-right">SIZE</span>
              <span className="text-[#8B949E] text-right">TOTAL</span>
            </div>
            {/* Asks */}
            {orderBook.asks.reverse().map((ask, i) => (
              <div key={i} className="grid grid-cols-3 gap-0 hover:bg-[#0D0D0D]">
                <span className="text-[#D32F2F]">{formatNumber(ask.price)}</span>
                <span className="text-[#8B949E] text-right">{ask.amount.toFixed(3)}</span>
                <span className="text-[#8B949E] text-right">{formatNumber(ask.total, 0)}</span>
              </div>
            ))}
            <div className="my-1 border-t border-[#2D3139]"></div>
            {/* Bids */}
            {orderBook.bids.map((bid, i) => (
              <div key={i} className="grid grid-cols-3 gap-0 hover:bg-[#0D0D0D]">
                <span className="text-[#2E865F]">{formatNumber(bid.price)}</span>
                <span className="text-[#8B949E] text-right">{bid.amount.toFixed(3)}</span>
                <span className="text-[#8B949E] text-right">{formatNumber(bid.total, 0)}</span>
              </div>
            ))}
          </div>

          {/* Technical Indicators */}
          <div className="p-2">
            <div className="text-[#8B949E] mb-1">TECHNICAL INDICATORS</div>
            <div className="space-y-0">
              {indicators.map((ind, i) => (
                <div key={i} className="flex items-center justify-between hover:bg-[#0D0D0D] px-1">
                  <span className="text-[#8B949E]">{ind.name}</span>
                  <span className="text-[#FFFFFF]">{typeof ind.value === 'number' ? formatNumber(ind.value, 2) : ind.value}</span>
                  <span className={`text-xs px-1 ${
                    ind.signal === 'BUY' || ind.signal === 'STRONG_BUY' ? 'bg-[#2E865F]' :
                    ind.signal === 'SELL' || ind.signal === 'OVERBOUGHT' ? 'bg-[#D32F2F]' :
                    'bg-[#3A3F48]'
                  } text-[#0D0D0D]`}>
                    {ind.signal}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center Panel - Main Chart Area */}
        <div className="flex-1 flex flex-col">
          {/* Price Header */}
          <div className="h-16 bg-[#1A1D23] border-b border-[#2D3139] px-4 py-2">
            <div className="flex items-center justify-between h-full">
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-[#8B949E] text-[10px]">LAST PRICE</span>
                  <div className="text-2xl font-bold text-[#FFFFFF]">
                    {formatNumber(liveData[selectedSymbol.toLowerCase()].price)}
                  </div>
                </div>
                <div>
                  <span className="text-[#8B949E] text-[10px]">24H CHANGE</span>
                  <div className={`text-lg font-bold ${
                    liveData[selectedSymbol.toLowerCase()].change >= 0 ? 'text-[#2E865F]' : 'text-[#D32F2F]'
                  }`}>
                    {liveData[selectedSymbol.toLowerCase()].change >= 0 ? '▲' : '▼'} 
                    {Math.abs(liveData[selectedSymbol.toLowerCase()].change).toFixed(2)}%
                  </div>
                </div>
                <div>
                  <span className="text-[#8B949E] text-[10px]">VOLUME</span>
                  <div className="text-lg text-[#FFFFFF]">
                    {formatVolume(liveData[selectedSymbol.toLowerCase()].volume)}
                  </div>
                </div>
                <div>
                  <span className="text-[#8B949E] text-[10px]">HIGH</span>
                  <div className="text-sm text-[#2E865F]">
                    {formatNumber(liveData[selectedSymbol.toLowerCase()].high)}
                  </div>
                </div>
                <div>
                  <span className="text-[#8B949E] text-[10px]">LOW</span>
                  <div className="text-sm text-[#D32F2F]">
                    {formatNumber(liveData[selectedSymbol.toLowerCase()].low)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chart Placeholder */}
          <div className="flex-1 bg-[#0D0D0D] border-b border-[#2D3139] p-2">
            <div className="h-full border border-[#2D3139] flex items-center justify-center">
              <div className="text-center">
                <BarChart2 className="w-12 h-12 text-[#3A3F48] mx-auto mb-2" />
                <div className="text-[#8B949E]">CHART MODULE</div>
                <div className="text-[#3A3F48] text-[10px]">Real-time price action display</div>
              </div>
            </div>
          </div>

          {/* Bottom Panel - Whale Transactions */}
          <div className="h-48 bg-[#1A1D23] overflow-auto">
            <div className="p-2">
              <div className="text-[#8B949E] mb-1">WHALE TRANSACTIONS</div>
              <table className="w-full">
                <thead>
                  <tr className="text-[#8B949E] text-[10px]">
                    <th className="text-left">TIME</th>
                    <th className="text-left">TYPE</th>
                    <th className="text-right">SIZE</th>
                    <th className="text-right">PRICE</th>
                    <th className="text-right">VALUE</th>
                    <th className="text-left">WALLET</th>
                  </tr>
                </thead>
                <tbody>
                  {whaleTransactions.map((tx, i) => (
                    <tr key={i} className="hover:bg-[#0D0D0D]">
                      <td className="text-[#8B949E]">{tx.time}</td>
                      <td className={`font-bold ${
                        tx.type === 'BUY' ? 'text-[#2E865F]' : 
                        tx.type === 'SELL' ? 'text-[#D32F2F]' : 
                        'text-[#FF9500]'
                      }`}>{tx.type}</td>
                      <td className="text-right text-[#FFFFFF]">{tx.amount.toFixed(2)}</td>
                      <td className="text-right text-[#FFFFFF]">{formatNumber(tx.price)}</td>
                      <td className="text-right text-[#FFFFFF] font-bold">${formatNumber(tx.value, 0)}</td>
                      <td className="text-[#FF9500] font-mono">{tx.wallet}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Panel - ML & Analytics */}
        <div className="w-80 border-l border-[#2D3139] bg-[#1A1D23]">
          {/* ML Predictions */}
          <div className="border-b border-[#2D3139] p-2">
            <div className="text-[#8B949E] mb-1">ML PREDICTIONS</div>
            <div className="space-y-1">
              {mlPredictions.map((pred, i) => (
                <div key={i} className="hover:bg-[#0D0D0D] px-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[#8B949E] text-[10px]">{pred.model}</span>
                    <span className={`text-[10px] px-1 ${
                      pred.signal.includes('BUY') ? 'bg-[#2E865F]' : 'bg-[#3A3F48]'
                    } text-[#0D0D0D]`}>
                      {pred.signal}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#FFFFFF] font-bold">{formatNumber(pred.prediction)}</span>
                    <span className="text-[#FF9500]">{pred.confidence.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Portfolio Metrics */}
          <div className="border-b border-[#2D3139] p-2">
            <div className="text-[#8B949E] mb-1">PORTFOLIO METRICS</div>
            <div className="space-y-1">
              {portfolioMetrics.map((metric, i) => (
                <div key={i} className="flex items-center justify-between hover:bg-[#0D0D0D] px-1">
                  <span className="text-[#8B949E] text-[10px]">{metric.metric}</span>
                  <span className="text-[#FFFFFF] font-bold">
                    {metric.metric.includes('Value') || metric.metric.includes('P&L') 
                      ? '$' + formatNumber(metric.value, 0)
                      : metric.metric.includes('Rate') || metric.metric.includes('Drawdown')
                      ? metric.value.toFixed(2) + '%'
                      : metric.value.toFixed(2)
                    }
                  </span>
                  <span className={`text-[10px] ${
                    metric.change >= 0 ? 'text-[#2E865F]' : 'text-[#D32F2F]'
                  }`}>
                    {metric.change >= 0 ? '▲' : '▼'} {Math.abs(metric.change).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* System Status */}
          <div className="p-2">
            <div className="text-[#8B949E] mb-1">SYSTEM STATUS</div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[#8B949E] text-[10px]">DATA FEED</span>
                <span className="text-[#2E865F] text-[10px]">● CONNECTED</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B949E] text-[10px]">LATENCY</span>
                <span className="text-[#FFFFFF] text-[10px]">12ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B949E] text-[10px]">CPU</span>
                <span className="text-[#FFFFFF] text-[10px]">34%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B949E] text-[10px]">MEMORY</span>
                <span className="text-[#FFFFFF] text-[10px]">2.4GB</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B949E] text-[10px]">TRACKED WALLETS</span>
                <span className="text-[#FF9500] text-[10px]">523,456,789</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B949E] text-[10px]">ACTIVE MODELS</span>
                <span className="text-[#FF9500] text-[10px]">7 / 7</span>
              </div>
            </div>
          </div>

          {/* MEV Scanner Status */}
          <div className="p-2 border-t border-[#2D3139]">
            <div className="text-[#8B949E] mb-1">MEV SCANNER</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-[#0D0D0D] border border-[#2D3139] p-1">
                <div className="text-[#8B949E] text-[10px]">OPPORTUNITIES</div>
                <div className="text-[#FF9500] font-bold text-lg">23</div>
              </div>
              <div className="bg-[#0D0D0D] border border-[#2D3139] p-1">
                <div className="text-[#8B949E] text-[10px]">AVG PROFIT</div>
                <div className="text-[#2E865F] font-bold text-lg">$1.8K</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        * {
          font-family: 'IBM Plex Mono', 'Consolas', 'Monaco', monospace;
          font-variant-numeric: tabular-nums;
          -webkit-font-smoothing: none;
          -moz-osx-font-smoothing: grayscale;
        }
        
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: #0D0D0D;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #3A3F48;
          border: 1px solid #2D3139;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #4A4F58;
        }
        
        select {
          appearance: none;
          background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23FF9500' stroke-width='2'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
          background-repeat: no-repeat;
          background-position: right 0.5rem center;
          background-size: 1em;
          padding-right: 2rem;
        }
        
        button:focus {
          outline: 1px solid #FF9500;
          outline-offset: -1px;
        }
      `}</style>
    </div>
  );
};

export default ApexQuantumUltraProfessional;