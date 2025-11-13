/**
 * APEX QUANTUM ULTRA - API Usage Examples
 * Copy these functions to use in your frontend
 */

// Initialize API connection
const API_BASE = 'http://localhost:8000';

// ============================================================================
// MARKET DATA
// ============================================================================

/**
 * Get current market prices
 */
async function getMarketPrices(symbols = null) {
    const url = symbols 
        ? `${API_BASE}/api/v1/market/prices?symbols=${symbols}`
        : `${API_BASE}/api/v1/market/prices`;
    
    const response = await fetch(url);
    return await response.json();
}

// Example usage:
// const prices = await getMarketPrices('BTC/USDT,ETH/USDT');
// console.log(prices);

/**
 * Get market sentiment
 */
async function getMarketSentiment() {
    const response = await fetch(`${API_BASE}/api/v1/market/sentiment`);
    return await response.json();
}

// ============================================================================
// EXCHANGE OPERATIONS
// ============================================================================

/**
 * Get available exchanges
 */
async function getExchanges() {
    const response = await fetch(`${API_BASE}/api/v1/exchanges`);
    return await response.json();
}

/**
 * Get ticker for specific symbol
 */
async function getTicker(exchange, symbol) {
    const response = await fetch(
        `${API_BASE}/api/v1/exchange/${exchange}/ticker/${symbol}`
    );
    return await response.json();
}

// Example:
// const btcPrice = await getTicker('mexc', 'BTC/USDT');
// console.log(`BTC Price: $${btcPrice.price}`);

/**
 * Get orderbook
 */
async function getOrderbook(exchange, symbol, limit = 20) {
    const response = await fetch(
        `${API_BASE}/api/v1/exchange/${exchange}/orderbook/${symbol}?limit=${limit}`
    );
    return await response.json();
}

/**
 * Get account balance
 */
async function getBalance(exchange) {
    const response = await fetch(
        `${API_BASE}/api/v1/exchange/${exchange}/balance`
    );
    return await response.json();
}

/**
 * Get all markets on exchange
 */
async function getMarkets(exchange) {
    const response = await fetch(
        `${API_BASE}/api/v1/exchange/${exchange}/markets`
    );
    return await response.json();
}

/**
 * Get OHLCV candlestick data
 */
async function getOHLCV(exchange, symbol, timeframe = '1h', limit = 100) {
    const response = await fetch(
        `${API_BASE}/api/v1/exchange/${exchange}/ohlcv/${symbol}?timeframe=${timeframe}&limit=${limit}`
    );
    return await response.json();
}

// Example:
// const candles = await getOHLCV('mexc', 'BTC/USDT', '1h', 100);
// console.log(candles);

/**
 * Place an order
 */
async function placeOrder(orderData) {
    const response = await fetch(`${API_BASE}/api/v1/order/place`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
    });
    return await response.json();
}

// Example:
// const order = await placeOrder({
//     exchange: 'mexc',
//     symbol: 'BTC/USDT',
//     side: 'buy',
//     type: 'limit',
//     amount: 0.001,
//     price: 100000
// });

// ============================================================================
// TOKEN ANALYSIS
// ============================================================================

/**
 * Score a token
 */
async function scoreToken(symbol, chain = 'ethereum') {
    const response = await fetch(`${API_BASE}/api/v1/score/token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ symbol, chain })
    });
    return await response.json();
}

/**
 * Get top rated tokens
 */
async function getTopTokens(limit = 10) {
    const response = await fetch(
        `${API_BASE}/api/v1/tokens/top?limit=${limit}`
    );
    return await response.json();
}

// ============================================================================
// WHALE TRACKING
// ============================================================================

/**
 * Analyze whale wallet
 */
async function analyzeWhale(address, chain = 'ethereum') {
    const response = await fetch(`${API_BASE}/api/v1/whale/analyze`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ address, chain })
    });
    return await response.json();
}

/**
 * Get whale alerts
 */
async function getWhaleAlerts(limit = 10) {
    const response = await fetch(
        `${API_BASE}/api/v1/whale/alerts?limit=${limit}`
    );
    return await response.json();
}

// ============================================================================
// MEV & ARBITRAGE
// ============================================================================

/**
 * Get MEV opportunities
 */
async function getMEVOpportunities(limit = 10) {
    const response = await fetch(
        `${API_BASE}/api/v1/mev/opportunities?limit=${limit}`
    );
    return await response.json();
}

// ============================================================================
// PORTFOLIO
// ============================================================================

/**
 * Get portfolio summary
 */
async function getPortfolioSummary() {
    const response = await fetch(`${API_BASE}/api/v1/portfolio/summary`);
    return await response.json();
}

// ============================================================================
// DASHBOARD
// ============================================================================

/**
 * Get dashboard data
 */
async function getDashboardData() {
    const response = await fetch(`${API_BASE}/api/v1/analytics/dashboard`);
    return await response.json();
}

// ============================================================================
// WEBSOCKET CONNECTION
// ============================================================================

/**
 * Connect to WebSocket for real-time updates
 */
function connectWebSocket(onMessage) {
    const ws = new WebSocket('ws://localhost:8765');
    
    ws.onopen = () => {
        console.log('WebSocket connected');
    };
    
    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        onMessage(data);
    };
    
    ws.onerror = (error) => {
        console.error('WebSocket error:', error);
    };
    
    ws.onclose = () => {
        console.log('WebSocket disconnected, reconnecting...');
        setTimeout(() => connectWebSocket(onMessage), 5000);
    };
    
    return ws;
}

// Example:
// const ws = connectWebSocket((data) => {
//     console.log('Real-time update:', data);
//     // Update your UI here
// });

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format price with commas
 */
function formatPrice(price) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(price);
}

/**
 * Format percentage
 */
function formatPercentage(value) {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
}

/**
 * Format large numbers
 */
function formatNumber(num) {
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(2);
}

// ============================================================================
// EXAMPLE: LIVE PRICE TICKER
// ============================================================================

/**
 * Create a live price ticker that updates every second
 */
async function createLiveTicker(symbol, elementId) {
    const element = document.getElementById(elementId);
    
    async function update() {
        try {
            const ticker = await getTicker('mexc', symbol);
            element.innerHTML = `
                <div class="ticker">
                    <span class="symbol">${symbol}</span>
                    <span class="price">${formatPrice(ticker.price)}</span>
                    <span class="change ${ticker.change_24h >= 0 ? 'positive' : 'negative'}">
                        ${formatPercentage(ticker.change_24h)}
                    </span>
                </div>
            `;
        } catch (error) {
            console.error('Error updating ticker:', error);
        }
    }
    
    // Update immediately
    update();
    
    // Update every second
    setInterval(update, 1000);
}

// Example usage:
// createLiveTicker('BTC/USDT', 'btc-ticker');

// ============================================================================
// EXAMPLE: ORDERBOOK DISPLAY
// ============================================================================

/**
 * Display orderbook
 */
async function displayOrderbook(exchange, symbol, elementId) {
    const element = document.getElementById(elementId);
    
    try {
        const orderbook = await getOrderbook(exchange, symbol, 10);
        
        let html = '<div class="orderbook">';
        
        // Asks (sells)
        html += '<div class="asks">';
        orderbook.asks.reverse().forEach(([price, amount]) => {
            html += `<div class="order ask">
                <span class="price">${price}</span>
                <span class="amount">${amount}</span>
            </div>`;
        });
        html += '</div>';
        
        // Spread
        const spread = orderbook.asks[0][0] - orderbook.bids[0][0];
        html += `<div class="spread">Spread: ${spread.toFixed(2)}</div>`;
        
        // Bids (buys)
        html += '<div class="bids">';
        orderbook.bids.forEach(([price, amount]) => {
            html += `<div class="order bid">
                <span class="price">${price}</span>
                <span class="amount">${amount}</span>
            </div>`;
        });
        html += '</div>';
        
        html += '</div>';
        element.innerHTML = html;
    } catch (error) {
        console.error('Error displaying orderbook:', error);
    }
}

// Example usage:
// displayOrderbook('mexc', 'BTC/USDT', 'orderbook-container');

// ============================================================================
// Export functions for use in other scripts
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getMarketPrices,
        getMarketSentiment,
        getExchanges,
        getTicker,
        getOrderbook,
        getBalance,
        getMarkets,
        getOHLCV,
        placeOrder,
        scoreToken,
        getTopTokens,
        analyzeWhale,
        getWhaleAlerts,
        getMEVOpportunities,
        getPortfolioSummary,
        getDashboardData,
        connectWebSocket,
        formatPrice,
        formatPercentage,
        formatNumber,
        createLiveTicker,
        displayOrderbook
    };
}
