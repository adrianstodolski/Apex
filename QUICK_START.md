# APEX QUANTUM ULTRA - Quick Start Guide

## Installation & Setup (5 Minutes)

### 1. Prerequisites Check
```bash
python --version  # Should be 3.8+
pip --version
```

### 2. Install Dependencies
```bash
# If venv doesn't exist yet
python -m venv venv

# Activate virtual environment
source venv/bin/activate  # Mac/Linux
# OR
venv\Scripts\activate  # Windows

# Install all dependencies
pip install -r requirements.txt
```

### 3. Start the Server
```bash
python apex_api.py
```

You should see:
```
INFO:     Started server process
INFO:     Uvicorn running on http://0.0.0.0:8000
✅ APEX QUANTUM ULTRA systems initialized successfully
```

### 4. Open the Application

Open your browser and go to:
```
http://localhost:8000/frontend/
```

## First 5 Minutes - What to Try

### 1. Watch Real-Time Price Updates
The main dashboard shows BTC, ETH, and SOL prices updating every second from live exchange data.

### 2. Try the Token Screener
Open browser console (F12) and run:
```javascript
// Find tokens with market cap > $1B
ApexAPI.screenTokens({
    min_market_cap: 1000000000,
    sort_by: 'score',
    limit: 10
}).then(data => console.table(data.tokens));
```

### 3. Create a Price Alert
```javascript
// Alert when BTC crosses $50,000
ApexAPI.createAlert({
    type: 'price',
    symbol: 'BTC',
    condition: 'above',
    threshold: 50000,
    notification_channels: ['console']
}).then(result => console.log('Alert created!', result));
```

### 4. View Chart Data
Click on different timeframes (1M, 5M, 1H, 1D) to see the chart update with real market data.

### 5. Switch Layouts
In the top-right corner, try different layouts:
- DEFAULT - Full overview
- TRADING - Focus on trading
- ANALYTICS - Focus on analysis
- MONITORING - System monitoring

## Common Use Cases

### Use Case 1: Find High-Potential Tokens
```javascript
// Find tokens with:
// - Market cap between $10M and $1B
// - High score (>80)
// - Good volume

ApexAPI.screenTokens({
    min_market_cap: 10000000,
    max_market_cap: 1000000000,
    min_score: 80,
    min_volume: 500000,
    sort_by: 'score',
    limit: 20
}).then(data => {
    console.log('Found', data.count, 'tokens');
    console.table(data.tokens);
});
```

### Use Case 2: Monitor Portfolio
```javascript
// Add a position
ApexAPI.addPortfolioPosition({
    symbol: 'ETH',
    amount: 10,
    entry_price: 2500,
    chain: 'ethereum'
}).then(() => {
    // Check performance
    return ApexAPI.getPortfolioPerformance();
}).then(perf => {
    console.log('Portfolio Value:', perf.total_value_usd);
    console.log('Total P&L:', perf.total_pnl, '(', perf.total_pnl_percent, '%)');
});
```

### Use Case 3: Track Whale Activity
The whale activity monitor at the bottom shows large transactions in real-time.

To analyze a specific wallet:
```javascript
ApexAPI.analyzeWhale('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb7', 'ethereum')
    .then(data => {
        console.log('Whale Classification:', data.classification);
        console.log('Holdings (USD):', data.holdings_usd);
        console.log('Activity Score:', data.activity_score);
    });
```

### Use Case 4: Set Multiple Alerts
```javascript
// BTC price alerts
const btcAlerts = [
    { condition: 'above', threshold: 50000, message: 'BTC crossed $50k!' },
    { condition: 'below', threshold: 45000, message: 'BTC dropped below $45k!' }
];

btcAlerts.forEach(alert => {
    ApexAPI.createAlert({
        type: 'price',
        symbol: 'BTC',
        ...alert,
        notification_channels: ['console']
    });
});

console.log('Alerts created! Check with:');
console.log('ApexAPI.getAlerts()');
```

## API Endpoint Examples

### Get Market Data
```bash
# Current prices
curl http://localhost:8000/api/v1/market/prices

# Market sentiment
curl http://localhost:8000/api/v1/market/sentiment

# Dashboard data
curl http://localhost:8000/api/v1/analytics/dashboard
```

### Token Screening
```bash
# Screen tokens
curl "http://localhost:8000/api/v1/screener?min_market_cap=1000000&min_score=70&limit=10"

# Trending tokens
curl http://localhost:8000/api/v1/screener/trending?limit=10

# New listings
curl http://localhost:8000/api/v1/screener/new?days=7&limit=20
```

### Chart Data
```bash
# Get OHLCV data
curl "http://localhost:8000/api/v1/chart/BTC?timeframe=1h&limit=100"
```

### Portfolio
```bash
# Add position
curl -X POST http://localhost:8000/api/v1/portfolio/add \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "ETH",
    "amount": 10,
    "entry_price": 2500,
    "chain": "ethereum"
  }'

# Get performance
curl http://localhost:8000/api/v1/portfolio/performance

# Get rebalance suggestions
curl http://localhost:8000/api/v1/portfolio/rebalance
```

### Alerts
```bash
# Create alert
curl -X POST http://localhost:8000/api/v1/alerts/create \
  -H "Content-Type: application/json" \
  -d '{
    "type": "price",
    "symbol": "BTC",
    "condition": "above",
    "threshold": 50000,
    "notification_channels": ["console"]
  }'

# List alerts
curl http://localhost:8000/api/v1/alerts

# Get alert history
curl http://localhost:8000/api/v1/alerts/history?limit=50

# Get statistics
curl http://localhost:8000/api/v1/alerts/statistics
```

## WebSocket Examples

### Connect to Price Feed
```javascript
// Prices update every second
ApexWS.connect('prices', (data) => {
    console.log('Price Update:', data);
});
```

### Connect to Order Book
```javascript
// Order book updates every 500ms
ApexWS.connect('orderbook/BTC', (data) => {
    console.log('Order Book:', data);
});
```

### Connect to Trade Feed
```javascript
// New trades as they happen
ApexWS.connect('trades', (data) => {
    console.log('New Trade:', data);
});
```

### Connect to Whale Alerts
```javascript
// Whale transactions
ApexWS.connect('whales', (data) => {
    console.log('Whale Alert:', data);
});
```

## Keyboard Shortcuts

- `Ctrl/Cmd + S` - Save current layout
- `Ctrl/Cmd + L` - Load layout
- `1-7` - Switch timeframes
- `F5` - Refresh all data

## Tips & Tricks

### 1. Persist Your Data
The app automatically saves:
- Selected layout
- Active symbol
- Timeframe preference

### 2. Use Browser Console
All API functions are available globally:
```javascript
ApexAPI     // API client
ApexWS      // WebSocket manager
ApexState   // State manager
ApexData    // Data integrator
ApexLayout  // Layout manager
ApexUtils   // Utility functions
```

### 3. Monitor Connection Status
```javascript
// Check WebSocket connections
console.log('Prices WS:', ApexWS.getStatus('prices'));
console.log('Orderbook WS:', ApexWS.getStatus('orderbook'));

// Get current state
console.log('Prices:', ApexState.get('prices'));
console.log('Portfolio:', ApexState.get('portfolio'));
```

### 4. Debug Mode
```javascript
// Enable verbose logging
localStorage.setItem('debug', 'true');

// Disable logging
localStorage.removeItem('debug');
```

## Troubleshooting

### Problem: "Connection Refused"
**Solution**: Make sure the backend is running on port 8000
```bash
python apex_api.py
```

### Problem: "WebSocket Closed"
**Solution**: WebSockets auto-reconnect. Check browser console for details.

### Problem: "No Chart Data"
**Solution**:
1. Check if exchange APIs are accessible
2. Try a different symbol
3. Check browser console for errors

### Problem: "API Errors"
**Solution**: Check the API docs at http://localhost:8000/docs

## Next Steps

1. **Read Full Documentation**: See IMPLEMENTATION_GUIDE.md
2. **Explore API**: Visit http://localhost:8000/docs
3. **Customize**: Modify weights in custom scoring
4. **Integrate**: Add your own exchange API keys
5. **Extend**: Add custom alerts and strategies

## Support

- Documentation: IMPLEMENTATION_GUIDE.md
- API Docs: http://localhost:8000/docs
- Browser Console: Press F12 for debugging

---

**Ready to trade smarter with APEX QUANTUM ULTRA!**
