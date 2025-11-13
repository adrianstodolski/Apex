/**
 * APEX QUANTUM ULTRA - API CLIENT & WEBSOCKET MANAGER
 * ====================================================
 * Complete frontend-backend integration layer
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

const CONFIG = {
    API_BASE: 'http://localhost:8000',
    WS_BASE: 'ws://localhost:8000',
    RECONNECT_INTERVAL: 3000,
    RECONNECT_MAX_ATTEMPTS: 10,
    UPDATE_INTERVALS: {
        prices: 1000,
        orderbook: 500,
        trades: 2000,
        whales: 5000
    }
};

// ============================================================================
// API CLIENT
// ============================================================================

class APIClient {
    constructor(baseUrl = CONFIG.API_BASE) {
        this.baseUrl = baseUrl;
        this.cache = new Map();
        this.cacheTimeout = 5000; // 5 seconds
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;

        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers,
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`API request failed for ${endpoint}:`, error);
            throw error;
        }
    }

    async getCached(key, fetcher, timeout = this.cacheTimeout) {
        const cached = this.cache.get(key);
        if (cached && Date.now() - cached.timestamp < timeout) {
            return cached.data;
        }

        const data = await fetcher();
        this.cache.set(key, { data, timestamp: Date.now() });
        return data;
    }

    // ========================================================================
    // MARKET DATA ENDPOINTS
    // ========================================================================

    async getPrices(symbols = null) {
        const query = symbols ? `?symbols=${symbols}` : '';
        return this.request(`/api/v1/market/prices${query}`);
    }

    async getMarketSentiment() {
        return this.request('/api/v1/market/sentiment');
    }

    async getDashboardData() {
        return this.request('/api/v1/analytics/dashboard');
    }

    // ========================================================================
    // TOKEN ENDPOINTS
    // ========================================================================

    async getTopTokens(limit = 10) {
        return this.request(`/api/v1/tokens/top?limit=${limit}`);
    }

    async scoreToken(symbol, chain = 'ethereum') {
        return this.request('/api/v1/score/token', {
            method: 'POST',
            body: JSON.stringify({ symbol, chain }),
        });
    }

    async screenTokens(filters = {}) {
        const params = new URLSearchParams(filters).toString();
        return this.request(`/api/v1/screener?${params}`);
    }

    // ========================================================================
    // CHARTING ENDPOINTS
    // ========================================================================

    async getChartData(symbol, timeframe = '1h', limit = 1000) {
        return this.request(`/api/v1/chart/${symbol}?timeframe=${timeframe}&limit=${limit}`);
    }

    async getOHLCV(exchange, symbol, timeframe = '1h', limit = 100) {
        return this.request(`/api/v1/exchange/${exchange}/ohlcv/${symbol}?timeframe=${timeframe}&limit=${limit}`);
    }

    // ========================================================================
    // WHALE TRACKING ENDPOINTS
    // ========================================================================

    async analyzeWhale(address, chain = 'ethereum') {
        return this.request('/api/v1/whale/analyze', {
            method: 'POST',
            body: JSON.stringify({ address, chain }),
        });
    }

    async getWhaleAlerts(limit = 10) {
        return this.request(`/api/v1/whale/alerts?limit=${limit}`);
    }

    // ========================================================================
    // PORTFOLIO ENDPOINTS
    // ========================================================================

    async getPortfolioSummary() {
        return this.request('/api/v1/portfolio/summary');
    }

    async addPortfolioPosition(position) {
        return this.request('/api/v1/portfolio/add', {
            method: 'POST',
            body: JSON.stringify(position),
        });
    }

    async getPortfolioPerformance() {
        return this.request('/api/v1/portfolio/performance');
    }

    async getRebalanceSuggestions() {
        return this.request('/api/v1/portfolio/rebalance');
    }

    // ========================================================================
    // EXCHANGE ENDPOINTS
    // ========================================================================

    async getExchanges() {
        return this.request('/api/v1/exchanges');
    }

    async getExchangeMarkets(exchange) {
        return this.request(`/api/v1/exchange/${exchange}/markets`);
    }

    async getExchangeTicker(exchange, symbol) {
        return this.request(`/api/v1/exchange/${exchange}/ticker/${symbol}`);
    }

    async getExchangeOrderbook(exchange, symbol, limit = 20) {
        return this.request(`/api/v1/exchange/${exchange}/orderbook/${symbol}?limit=${limit}`);
    }

    async getExchangeBalance(exchange) {
        return this.request(`/api/v1/exchange/${exchange}/balance`);
    }

    async placeOrder(order) {
        return this.request('/api/v1/order/place', {
            method: 'POST',
            body: JSON.stringify(order),
        });
    }

    // ========================================================================
    // ALERT ENDPOINTS
    // ========================================================================

    async createAlert(alertConfig) {
        return this.request('/api/v1/alerts/create', {
            method: 'POST',
            body: JSON.stringify(alertConfig),
        });
    }

    async getAlerts() {
        return this.request('/api/v1/alerts');
    }

    async deleteAlert(alertId) {
        return this.request(`/api/v1/alerts/${alertId}`, {
            method: 'DELETE',
        });
    }

    // ========================================================================
    // FRONTEND-SPECIFIC ENDPOINTS
    // ========================================================================

    async getTechnicalIndicators(symbol) {
        return this.request(`/frontend/api/technical-indicators/${symbol}`);
    }

    async getMarketDepth(symbol) {
        return this.request(`/frontend/api/market-depth/${symbol}`);
    }

    async getMarketHeatmap() {
        return this.request('/frontend/api/heatmap');
    }

    async getLiquidations() {
        return this.request('/frontend/api/liquidations');
    }

    async getFearGreedIndex() {
        return this.request('/frontend/api/fear-greed-index');
    }

    async getUserLayouts() {
        return this.request('/frontend/api/user/layouts');
    }

    async getUserWatchlist() {
        return this.request('/frontend/api/user/watchlist');
    }
}

// ============================================================================
// WEBSOCKET MANAGER
// ============================================================================

class WebSocketManager {
    constructor(baseUrl = CONFIG.WS_BASE) {
        this.baseUrl = baseUrl;
        this.connections = new Map();
        this.reconnectAttempts = new Map();
        this.callbacks = new Map();
        this.isConnected = new Map();
    }

    connect(channel, callback) {
        if (this.connections.has(channel)) {
            console.log(`Already connected to ${channel}`);
            return;
        }

        const url = `${this.baseUrl}/frontend/ws/${channel}`;
        const ws = new WebSocket(url);

        ws.onopen = () => {
            console.log(`WebSocket connected to ${channel}`);
            this.isConnected.set(channel, true);
            this.reconnectAttempts.set(channel, 0);
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (callback) {
                    callback(data);
                }

                // Also notify all registered callbacks for this channel
                const channelCallbacks = this.callbacks.get(channel) || [];
                channelCallbacks.forEach(cb => cb(data));
            } catch (error) {
                console.error(`Error parsing WebSocket message for ${channel}:`, error);
            }
        };

        ws.onerror = (error) => {
            console.error(`WebSocket error on ${channel}:`, error);
        };

        ws.onclose = () => {
            console.log(`WebSocket disconnected from ${channel}`);
            this.isConnected.set(channel, false);
            this.connections.delete(channel);

            // Attempt to reconnect
            this.reconnect(channel, callback);
        };

        this.connections.set(channel, ws);
        return ws;
    }

    reconnect(channel, callback) {
        const attempts = this.reconnectAttempts.get(channel) || 0;

        if (attempts >= CONFIG.RECONNECT_MAX_ATTEMPTS) {
            console.error(`Max reconnection attempts reached for ${channel}`);
            return;
        }

        this.reconnectAttempts.set(channel, attempts + 1);

        setTimeout(() => {
            console.log(`Reconnecting to ${channel} (attempt ${attempts + 1})`);
            this.connect(channel, callback);
        }, CONFIG.RECONNECT_INTERVAL);
    }

    disconnect(channel) {
        const ws = this.connections.get(channel);
        if (ws) {
            ws.close();
            this.connections.delete(channel);
            this.isConnected.set(channel, false);
        }
    }

    disconnectAll() {
        this.connections.forEach((ws, channel) => {
            this.disconnect(channel);
        });
    }

    on(channel, callback) {
        const callbacks = this.callbacks.get(channel) || [];
        callbacks.push(callback);
        this.callbacks.set(channel, callbacks);
    }

    off(channel, callback) {
        const callbacks = this.callbacks.get(channel) || [];
        const index = callbacks.indexOf(callback);
        if (index > -1) {
            callbacks.splice(index, 1);
            this.callbacks.set(channel, callbacks);
        }
    }

    send(channel, data) {
        const ws = this.connections.get(channel);
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(data));
        } else {
            console.warn(`Cannot send to ${channel}: connection not open`);
        }
    }

    getStatus(channel) {
        return this.isConnected.get(channel) || false;
    }
}

// ============================================================================
// STATE MANAGER
// ============================================================================

class StateManager {
    constructor() {
        this.state = {
            prices: {},
            orderbook: {},
            trades: [],
            whales: [],
            portfolio: {},
            alerts: [],
            technicalIndicators: {},
            mlPredictions: {},
            systemStatus: {},
        };
        this.listeners = new Map();
    }

    get(key) {
        return this.state[key];
    }

    set(key, value) {
        this.state[key] = value;
        this.notify(key, value);
    }

    update(key, updater) {
        const current = this.state[key];
        const updated = typeof updater === 'function' ? updater(current) : updater;
        this.set(key, updated);
    }

    subscribe(key, callback) {
        const listeners = this.listeners.get(key) || [];
        listeners.push(callback);
        this.listeners.set(key, listeners);

        // Return unsubscribe function
        return () => {
            const index = listeners.indexOf(callback);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        };
    }

    notify(key, value) {
        const listeners = this.listeners.get(key) || [];
        listeners.forEach(callback => {
            try {
                callback(value);
            } catch (error) {
                console.error(`Error in listener for ${key}:`, error);
            }
        });
    }
}

// ============================================================================
// DATA INTEGRATOR - Ties everything together
// ============================================================================

class DataIntegrator {
    constructor() {
        this.api = new APIClient();
        this.ws = new WebSocketManager();
        this.state = new StateManager();
        this.updateIntervals = new Map();
    }

    async initialize() {
        console.log('Initializing Data Integrator...');

        // Fetch initial data
        await this.fetchInitialData();

        // Setup WebSocket connections
        this.setupWebSockets();

        // Setup polling for non-WebSocket data
        this.setupPolling();

        console.log('Data Integrator initialized successfully');
    }

    async fetchInitialData() {
        try {
            // Fetch market data
            const prices = await this.api.getPrices();
            this.state.set('prices', prices.prices || {});

            // Fetch portfolio
            const portfolio = await this.api.getPortfolioSummary();
            this.state.set('portfolio', portfolio);

            // Fetch top tokens
            const topTokens = await this.api.getTopTokens(10);
            this.state.set('topTokens', topTokens.tokens || []);

            // Fetch dashboard data
            const dashboard = await this.api.getDashboardData();
            this.state.set('dashboard', dashboard);

        } catch (error) {
            console.error('Error fetching initial data:', error);
        }
    }

    setupWebSockets() {
        // Price updates
        this.ws.connect('prices', (data) => {
            if (data.type === 'price_update') {
                const prices = {};
                data.data.forEach(item => {
                    prices[item.symbol] = item;
                });
                this.state.update('prices', (current) => ({...current, ...prices}));
            }
        });

        // Order book updates
        this.ws.connect('orderbook/BTC', (data) => {
            if (data.type === 'orderbook_update') {
                this.state.set('orderbook', {
                    symbol: data.symbol,
                    bids: data.bids,
                    asks: data.asks,
                    timestamp: data.timestamp
                });
            }
        });

        // Trade feed
        this.ws.connect('trades', (data) => {
            if (data.type === 'trade') {
                this.state.update('trades', (current) => {
                    const trades = [data.data, ...current];
                    return trades.slice(0, 100); // Keep last 100 trades
                });
            }
        });

        // Whale alerts
        this.ws.connect('whales', (data) => {
            if (data.type === 'whale_transaction') {
                this.state.update('whales', (current) => {
                    const whales = [data.data, ...current];
                    return whales.slice(0, 50); // Keep last 50 whale transactions
                });
            }
        });
    }

    setupPolling() {
        // Update technical indicators every 10 seconds
        this.startPolling('technicalIndicators', async () => {
            const indicators = await this.api.getTechnicalIndicators('BTC');
            this.state.set('technicalIndicators', indicators.indicators || {});
        }, 10000);

        // Update market sentiment every 30 seconds
        this.startPolling('sentiment', async () => {
            const sentiment = await this.api.getMarketSentiment();
            this.state.set('sentiment', sentiment);
        }, 30000);

        // Update portfolio every 60 seconds
        this.startPolling('portfolio', async () => {
            const portfolio = await this.api.getPortfolioSummary();
            this.state.set('portfolio', portfolio);
        }, 60000);
    }

    startPolling(key, fetcher, interval) {
        // Clear existing interval if any
        if (this.updateIntervals.has(key)) {
            clearInterval(this.updateIntervals.get(key));
        }

        // Fetch immediately
        fetcher().catch(error => console.error(`Error in ${key} polling:`, error));

        // Set up interval
        const intervalId = setInterval(() => {
            fetcher().catch(error => console.error(`Error in ${key} polling:`, error));
        }, interval);

        this.updateIntervals.set(key, intervalId);
    }

    stopPolling(key) {
        if (this.updateIntervals.has(key)) {
            clearInterval(this.updateIntervals.get(key));
            this.updateIntervals.delete(key);
        }
    }

    stopAllPolling() {
        this.updateIntervals.forEach((intervalId) => {
            clearInterval(intervalId);
        });
        this.updateIntervals.clear();
    }

    destroy() {
        this.stopAllPolling();
        this.ws.disconnectAll();
    }
}

// ============================================================================
// LAYOUT MANAGER
// ============================================================================

class LayoutManager {
    constructor() {
        this.currentLayout = 'default';
        this.layouts = new Map();
        this.loadLayouts();
    }

    loadLayouts() {
        const saved = localStorage.getItem('apex_layouts');
        if (saved) {
            try {
                const layouts = JSON.parse(saved);
                layouts.forEach(layout => {
                    this.layouts.set(layout.id, layout);
                });
            } catch (error) {
                console.error('Error loading layouts:', error);
            }
        }

        // Add default layouts if none exist
        if (this.layouts.size === 0) {
            this.addDefaultLayouts();
        }
    }

    addDefaultLayouts() {
        this.layouts.set('default', {
            id: 'default',
            name: 'Default Layout',
            panels: ['market', 'chart', 'orderbook', 'trades', 'indicators'],
        });

        this.layouts.set('trading', {
            id: 'trading',
            name: 'Trading Focus',
            panels: ['chart', 'orderbook', 'trades', 'portfolio'],
        });

        this.layouts.set('analysis', {
            id: 'analysis',
            name: 'Analysis View',
            panels: ['chart', 'indicators', 'ml_predictions', 'whales'],
        });

        this.layouts.set('monitoring', {
            id: 'monitoring',
            name: 'Monitoring Dashboard',
            panels: ['market', 'whales', 'alerts', 'portfolio', 'system'],
        });

        this.saveLayouts();
    }

    saveLayouts() {
        const layouts = Array.from(this.layouts.values());
        localStorage.setItem('apex_layouts', JSON.stringify(layouts));
    }

    getLayout(id) {
        return this.layouts.get(id);
    }

    getAllLayouts() {
        return Array.from(this.layouts.values());
    }

    setCurrentLayout(id) {
        if (this.layouts.has(id)) {
            this.currentLayout = id;
            localStorage.setItem('apex_current_layout', id);
            return true;
        }
        return false;
    }

    getCurrentLayout() {
        return this.layouts.get(this.currentLayout);
    }

    saveLayout(id, name, panels) {
        this.layouts.set(id, { id, name, panels });
        this.saveLayouts();
    }

    deleteLayout(id) {
        if (id !== 'default') {
            this.layouts.delete(id);
            this.saveLayouts();
            return true;
        }
        return false;
    }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const Utils = {
    formatNumber(num, decimals = 2) {
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(num);
    },

    formatVolume(num) {
        if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
        if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
        if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
        return num.toFixed(0);
    },

    formatPrice(price, decimals = 2) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(price);
    },

    formatPercent(value, decimals = 2) {
        return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
    },

    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toTimeString().split(' ')[0];
    },

    formatDate(timestamp) {
        const date = new Date(timestamp);
        return date.toISOString().split('T')[0];
    },

    formatDateTime(timestamp) {
        const date = new Date(timestamp);
        return date.toISOString().replace('T', ' ').substring(0, 19);
    },

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    throttle(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func(...args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
};

// ============================================================================
// EXPORT GLOBAL INSTANCES
// ============================================================================

// Create global instances
const apexAPI = new APIClient();
const apexWS = new WebSocketManager();
const apexState = new StateManager();
const apexData = new DataIntegrator();
const apexLayout = new LayoutManager();

// Export to window for global access
if (typeof window !== 'undefined') {
    window.ApexAPI = apexAPI;
    window.ApexWS = apexWS;
    window.ApexState = apexState;
    window.ApexData = apexData;
    window.ApexLayout = apexLayout;
    window.ApexUtils = Utils;
}

console.log('APEX QUANTUM ULTRA - API Client loaded successfully');
