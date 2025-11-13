"""
APEX QUANTUM ULTRA - Enhanced Frontend Features
================================================
Additional endpoints to power the professional trading interface
"""

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.responses import HTMLResponse, FileResponse
from typing import Dict, List, Set, Optional
import asyncio
import json
import os
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

# Create router for frontend features
frontend_router = APIRouter(prefix="/frontend", tags=["Frontend Features"])

# Global references to system components (will be set by apex_api.py)
_scoring_engine = None
_exchange_manager = None
_whale_system = None

def set_system_components(scoring_engine=None, exchange_manager=None, whale_system=None):
    """Set references to system components"""
    global _scoring_engine, _exchange_manager, _whale_system
    _scoring_engine = scoring_engine
    _exchange_manager = exchange_manager
    _whale_system = whale_system

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, Set[WebSocket]] = {
            'prices': set(),
            'orderbook': set(),
            'trades': set(),
            'whales': set(),
            'alerts': set()
        }

    async def connect(self, websocket: WebSocket, channel: str):
        await websocket.accept()
        if channel in self.active_connections:
            self.active_connections[channel].add(websocket)
            logger.info(f"WebSocket connected to {channel}: {len(self.active_connections[channel])} total")

    def disconnect(self, websocket: WebSocket, channel: str):
        if channel in self.active_connections:
            self.active_connections[channel].discard(websocket)
            logger.info(f"WebSocket disconnected from {channel}: {len(self.active_connections[channel])} remaining")

    async def broadcast(self, channel: str, message: dict):
        """Broadcast message to all clients in a channel"""
        if channel not in self.active_connections:
            return

        disconnected = set()
        for connection in self.active_connections[channel]:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"Error broadcasting to {channel}: {e}")
                disconnected.add(connection)

        # Clean up disconnected clients
        self.active_connections[channel] -= disconnected

manager = ConnectionManager()


# ============================================================================
# STATIC FILE SERVING
# ============================================================================

@frontend_router.get("/", response_class=HTMLResponse)
async def serve_frontend():
    """Serve the main frontend application"""
    design_path = os.path.join(os.path.dirname(__file__), 'design')
    html_path = os.path.join(design_path, 'apex-quantum-ultra-professional.html')

    if os.path.exists(html_path):
        with open(html_path, 'r') as f:
            return HTMLResponse(content=f.read())
    else:
        return HTMLResponse(content="""
        <!DOCTYPE html>
        <html>
        <head><title>APEX QUANTUM ULTRA</title></head>
        <body>
            <h1>APEX QUANTUM ULTRA</h1>
            <p>Frontend not found. Please check design/ folder.</p>
            <p>API Running: <a href="/docs">View API Docs</a></p>
        </body>
        </html>
        """)


@frontend_router.get("/design/{file_path:path}")
async def serve_design_files(file_path: str):
    """Serve CSS, JS and other design assets"""
    design_path = os.path.join(os.path.dirname(__file__), 'design', file_path)

    if os.path.exists(design_path) and os.path.isfile(design_path):
        return FileResponse(design_path)
    else:
        raise HTTPException(status_code=404, detail="File not found")


# ============================================================================
# WEBSOCKET ENDPOINTS
# ============================================================================

@frontend_router.websocket("/ws/prices")
async def websocket_prices(websocket: WebSocket):
    """Real-time price updates for all tracked tokens"""
    await manager.connect(websocket, 'prices')
    try:
        # Send initial data
        await websocket.send_json({
            "type": "connected",
            "channel": "prices",
            "timestamp": datetime.now().isoformat()
        })

        # Keep connection alive and send updates
        while True:
            price_data_list = []

            # Get real prices from exchange manager if available
            if _exchange_manager:
                symbols = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT']
                for symbol in symbols:
                    try:
                        ticker = await _exchange_manager.get_ticker(symbol)
                        if ticker:
                            symbol_name = symbol.split('/')[0]
                            price_data_list.append({
                                "symbol": symbol_name,
                                "price": ticker.get('price', 0),
                                "change_24h": ticker.get('change_24h', 0),
                                "volume": ticker.get('volume', 0),
                                "high": ticker.get('high', 0),
                                "low": ticker.get('low', 0)
                            })
                    except Exception as e:
                        logger.warning(f"Error fetching {symbol}: {e}")

            # Fallback to simulated data if no real data
            if not price_data_list:
                price_data_list = [
                    {"symbol": "BTC", "price": 48234.56, "change_24h": 2.34, "volume": 1230000000},
                    {"symbol": "ETH", "price": 3021.45, "change_24h": 1.87, "volume": 890000000},
                    {"symbol": "SOL", "price": 102.34, "change_24h": 5.12, "volume": 450000000}
                ]

            await websocket.send_json({
                "type": "price_update",
                "data": price_data_list,
                "timestamp": datetime.now().isoformat()
            })
            await asyncio.sleep(1)  # Update every second

    except WebSocketDisconnect:
        manager.disconnect(websocket, 'prices')
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(websocket, 'prices')


@frontend_router.websocket("/ws/orderbook/{symbol}")
async def websocket_orderbook(websocket: WebSocket, symbol: str):
    """Real-time order book updates"""
    await manager.connect(websocket, 'orderbook')
    try:
        await websocket.send_json({
            "type": "connected",
            "channel": "orderbook",
            "symbol": symbol,
            "timestamp": datetime.now().isoformat()
        })

        while True:
            # Simulate order book data
            orderbook_data = {
                "type": "orderbook_update",
                "symbol": symbol,
                "bids": [
                    {"price": 48234.0, "size": 2.345, "total": 113000},
                    {"price": 48233.5, "size": 1.456, "total": 70200},
                    {"price": 48233.0, "size": 3.234, "total": 156000}
                ],
                "asks": [
                    {"price": 48235.0, "size": 1.234, "total": 59500},
                    {"price": 48235.5, "size": 0.987, "total": 47600},
                    {"price": 48236.0, "size": 2.123, "total": 102400}
                ],
                "timestamp": datetime.now().isoformat()
            }
            await websocket.send_json(orderbook_data)
            await asyncio.sleep(0.5)  # Update every 500ms

    except WebSocketDisconnect:
        manager.disconnect(websocket, 'orderbook')
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(websocket, 'orderbook')


@frontend_router.websocket("/ws/trades")
async def websocket_trades(websocket: WebSocket):
    """Real-time trade feed"""
    await manager.connect(websocket, 'trades')
    try:
        await websocket.send_json({
            "type": "connected",
            "channel": "trades",
            "timestamp": datetime.now().isoformat()
        })

        while True:
            # Simulate recent trades
            trade_data = {
                "type": "trade",
                "data": {
                    "time": datetime.now().strftime("%H:%M:%S"),
                    "symbol": "BTC/USDT",
                    "side": "buy" if int(datetime.now().timestamp()) % 2 else "sell",
                    "price": 48234.56,
                    "size": 0.123,
                    "value": 5933.45
                },
                "timestamp": datetime.now().isoformat()
            }
            await websocket.send_json(trade_data)
            await asyncio.sleep(2)  # New trade every 2 seconds

    except WebSocketDisconnect:
        manager.disconnect(websocket, 'trades')
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(websocket, 'trades')


@frontend_router.websocket("/ws/whales")
async def websocket_whale_alerts(websocket: WebSocket):
    """Real-time whale transaction alerts"""
    await manager.connect(websocket, 'whales')
    try:
        await websocket.send_json({
            "type": "connected",
            "channel": "whales",
            "timestamp": datetime.now().isoformat()
        })

        while True:
            # Simulate whale transactions
            whale_data = {
                "type": "whale_transaction",
                "data": {
                    "time": datetime.now().strftime("%H:%M:%S"),
                    "wallet": f"0x{hex(int(datetime.now().timestamp()))[2:8]}...",
                    "type": "BUY" if int(datetime.now().timestamp()) % 2 else "SELL",
                    "token": "ETH",
                    "size": 125.45,
                    "value_usd": 6050000,
                    "exchange": "Binance"
                },
                "timestamp": datetime.now().isoformat()
            }
            await websocket.send_json(whale_data)
            await asyncio.sleep(5)  # Whale alert every 5 seconds

    except WebSocketDisconnect:
        manager.disconnect(websocket, 'whales')
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(websocket, 'whales')


# ============================================================================
# ADDITIONAL API ENDPOINTS FOR FRONTEND
# ============================================================================

@frontend_router.get("/api/technical-indicators/{symbol}")
async def get_technical_indicators(symbol: str):
    """Get current technical indicators for a symbol"""
    # Simulate technical indicators
    return {
        "symbol": symbol,
        "indicators": {
            "RSI_14": {"value": 67.45, "signal": "NEUTRAL", "change": 2.3},
            "MACD": {"value": 234.56, "signal": "BUY", "change": 5.1},
            "BB_20_2": {"value": 48100, "signal": "SELL", "change": -1.2},
            "EMA_50": {"value": 47890, "signal": "BUY", "change": 3.4},
            "SMA_200": {"value": 46500, "signal": "BUY", "change": 1.8}
        },
        "timestamp": datetime.now().isoformat()
    }


@frontend_router.get("/api/market-depth/{symbol}")
async def get_market_depth(symbol: str):
    """Get market depth visualization data"""
    return {
        "symbol": symbol,
        "depth": {
            "bids": [
                {"price": p, "volume": v, "cumulative": c}
                for p, v, c in [
                    (48234.0, 2.345, 2.345),
                    (48233.5, 1.456, 3.801),
                    (48233.0, 3.234, 7.035),
                    (48232.5, 2.123, 9.158),
                    (48232.0, 1.789, 10.947)
                ]
            ],
            "asks": [
                {"price": p, "volume": v, "cumulative": c}
                for p, v, c in [
                    (48235.0, 1.234, 1.234),
                    (48235.5, 0.987, 2.221),
                    (48236.0, 2.123, 4.344),
                    (48236.5, 1.567, 5.911),
                    (48237.0, 2.890, 8.801)
                ]
            ]
        },
        "timestamp": datetime.now().isoformat()
    }


@frontend_router.get("/api/heatmap")
async def get_market_heatmap():
    """Get market heatmap data"""
    return {
        "sectors": [
            {"name": "DeFi", "change": 3.45, "volume": 1200000000, "tokens": 45},
            {"name": "Layer 1", "change": 2.18, "volume": 5600000000, "tokens": 12},
            {"name": "Layer 2", "change": 5.67, "volume": 890000000, "tokens": 8},
            {"name": "NFT", "change": -1.23, "volume": 340000000, "tokens": 23},
            {"name": "Gaming", "change": 8.90, "volume": 670000000, "tokens": 34}
        ],
        "timestamp": datetime.now().isoformat()
    }


@frontend_router.get("/api/liquidations")
async def get_recent_liquidations():
    """Get recent liquidation events"""
    return {
        "liquidations": [
            {
                "time": "14:32:01",
                "symbol": "BTC/USDT",
                "side": "LONG",
                "size": 125.45,
                "value": 6050000,
                "exchange": "Binance",
                "leverage": "10x"
            },
            {
                "time": "14:31:45",
                "symbol": "ETH/USDT",
                "side": "SHORT",
                "size": 387.23,
                "value": 1170000,
                "exchange": "ByBit",
                "leverage": "20x"
            }
        ],
        "total_24h": 450000000,
        "timestamp": datetime.now().isoformat()
    }


@frontend_router.get("/api/fear-greed-index")
async def get_fear_greed_index():
    """Get current fear & greed index"""
    return {
        "value": 65,
        "classification": "Greed",
        "change_24h": 5,
        "components": {
            "volatility": 72,
            "market_momentum": 68,
            "social_media": 61,
            "surveys": 55,
            "dominance": 70,
            "trends": 63
        },
        "timestamp": datetime.now().isoformat()
    }


# ============================================================================
# LAYOUT & PREFERENCES
# ============================================================================

@frontend_router.get("/api/user/layouts")
async def get_user_layouts():
    """Get saved user layouts"""
    return {
        "layouts": [
            {"id": "default", "name": "Default Layout", "default": True},
            {"id": "trading", "name": "Trading Focus", "default": False},
            {"id": "analysis", "name": "Analysis View", "default": False}
        ]
    }


@frontend_router.get("/api/user/watchlist")
async def get_user_watchlist():
    """Get user's watchlist"""
    return {
        "watchlist": [
            {"symbol": "BTC", "alerts": True},
            {"symbol": "ETH", "alerts": True},
            {"symbol": "SOL", "alerts": False},
            {"symbol": "AVAX", "alerts": True}
        ]
    }


# Export the router
__all__ = ['frontend_router', 'manager']
