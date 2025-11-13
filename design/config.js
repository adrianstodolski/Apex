// APEX QUANTUM ULTRA - Frontend Configuration

const API_CONFIG = {
    baseURL: 'http://localhost:8000',
    wsURL: 'ws://localhost:8765',
    endpoints: {
        health: '/health',
        tokenScore: '/api/v1/score/token',
        topTokens: '/api/v1/tokens/top',
        whaleAnalyze: '/api/v1/whale/analyze',
        whaleAlerts: '/api/v1/whale/alerts',
        marketPrices: '/api/v1/market/prices',
        marketSentiment: '/api/v1/market/sentiment',
        mevOpportunities: '/api/v1/mev/opportunities',
        portfolioSummary: '/api/v1/portfolio/summary',
        dashboard: '/api/v1/analytics/dashboard',
        // Exchange endpoints
        exchanges: '/api/v1/exchanges',
        exchangeMarkets: (exchange) => `/api/v1/exchange/${exchange}/markets`,
        exchangeTicker: (exchange, symbol) => `/api/v1/exchange/${exchange}/ticker/${symbol}`,
        exchangeOrderbook: (exchange, symbol) => `/api/v1/exchange/${exchange}/orderbook/${symbol}`,
        exchangeBalance: (exchange) => `/api/v1/exchange/${exchange}/balance`,
        placeOrder: '/api/v1/order/place',
        ohlcv: (exchange, symbol) => `/api/v1/exchange/${exchange}/ohlcv/${symbol}`
    }
};

// API Helper Functions
const API = {
    async get(endpoint, params = {}) {
        const url = new URL(`${API_CONFIG.baseURL}${endpoint}`);
        Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));
        
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('API GET Error:', error);
            throw error;
        }
    },
    
    async post(endpoint, data = {}) {
        try {
            const response = await fetch(`${API_CONFIG.baseURL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('API POST Error:', error);
            throw error;
        }
    },
    
    // WebSocket connection
    connectWebSocket(onMessage, onError) {
        const ws = new WebSocket(API_CONFIG.wsURL);
        
        ws.onopen = () => {
            console.log('WebSocket connected');
        };
        
        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                onMessage(data);
            } catch (error) {
                console.error('WebSocket message error:', error);
            }
        };
        
        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            if (onError) onError(error);
        };
        
        ws.onclose = () => {
            console.log('WebSocket disconnected');
            // Reconnect after 5 seconds
            setTimeout(() => this.connectWebSocket(onMessage, onError), 5000);
        };
        
        return ws;
    }
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { API_CONFIG, API };
}
