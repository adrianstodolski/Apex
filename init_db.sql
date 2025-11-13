-- APEX QUANTUM ULTRA Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    api_key VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Token scores table
CREATE TABLE IF NOT EXISTS token_scores (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(50) NOT NULL,
    chain VARCHAR(50) NOT NULL,
    score DECIMAL(5,2),
    fundamental_score DECIMAL(5,2),
    technical_score DECIMAL(5,2),
    sentiment_score DECIMAL(5,2),
    risk_score DECIMAL(5,2),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_token_scores_symbol ON token_scores(symbol);
CREATE INDEX IF NOT EXISTS idx_token_scores_timestamp ON token_scores(timestamp);

-- Whale addresses table
CREATE TABLE IF NOT EXISTS whale_addresses (
    id SERIAL PRIMARY KEY,
    address VARCHAR(255) NOT NULL,
    chain VARCHAR(50) NOT NULL,
    label VARCHAR(255),
    category VARCHAR(100),
    verified BOOLEAN DEFAULT FALSE,
    first_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_activity TIMESTAMP,
    UNIQUE(address, chain)
);

CREATE INDEX IF NOT EXISTS idx_whale_addresses_address ON whale_addresses(address);

-- Whale transactions table
CREATE TABLE IF NOT EXISTS whale_transactions (
    id SERIAL PRIMARY KEY,
    address VARCHAR(255) NOT NULL,
    chain VARCHAR(50) NOT NULL,
    tx_hash VARCHAR(255) UNIQUE NOT NULL,
    token VARCHAR(50),
    amount DECIMAL(30,10),
    amount_usd DECIMAL(20,2),
    tx_type VARCHAR(50),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_whale_transactions_address ON whale_transactions(address);
CREATE INDEX IF NOT EXISTS idx_whale_transactions_timestamp ON whale_transactions(timestamp);

-- Market data table
CREATE TABLE IF NOT EXISTS market_data (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(50) NOT NULL,
    price DECIMAL(20,8),
    volume_24h DECIMAL(20,2),
    market_cap DECIMAL(20,2),
    change_24h DECIMAL(10,4),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_market_data_symbol ON market_data(symbol);
CREATE INDEX IF NOT EXISTS idx_market_data_timestamp ON market_data(timestamp);

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    alert_type VARCHAR(100) NOT NULL,
    condition JSONB,
    channels JSONB,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    triggered_count INTEGER DEFAULT 0,
    last_triggered TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON alerts(user_id);

-- Portfolio positions table
CREATE TABLE IF NOT EXISTS portfolio_positions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    symbol VARCHAR(50) NOT NULL,
    chain VARCHAR(50),
    amount DECIMAL(30,10),
    entry_price DECIMAL(20,8),
    current_price DECIMAL(20,8),
    pnl DECIMAL(20,2),
    pnl_percent DECIMAL(10,4),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_portfolio_positions_user_id ON portfolio_positions(user_id);

-- MEV opportunities table
CREATE TABLE IF NOT EXISTS mev_opportunities (
    id SERIAL PRIMARY KEY,
    opportunity_type VARCHAR(100) NOT NULL,
    profit_usd DECIMAL(20,2),
    gas_cost DECIMAL(20,2),
    net_profit DECIMAL(20,2),
    status VARCHAR(50) DEFAULT 'pending',
    details JSONB,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
