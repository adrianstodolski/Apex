"""
Exchange Integration Module
Support for MEXC, Bybit, and other exchanges
"""

import ccxt
import logging
from typing import Dict, List, Optional, Any
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)


class ExchangeManager:
    """Unified exchange manager for multiple exchanges"""
    
    def __init__(self):
        self.exchanges = {}
        self._initialize_exchanges()
    
    def _initialize_exchanges(self):
        """Initialize all configured exchanges"""
        
        # MEXC
        if os.getenv('MEXC_API_KEY'):
            try:
                self.exchanges['mexc'] = ccxt.mexc({
                    'apiKey': os.getenv('MEXC_API_KEY'),
                    'secret': os.getenv('MEXC_API_SECRET'),
                    'enableRateLimit': True,
                })
                logger.info("MEXC exchange initialized")
            except Exception as e:
                logger.error(f"Failed to initialize MEXC: {e}")
        
        # Bybit
        if os.getenv('BYBIT_API_KEY'):
            try:
                self.exchanges['bybit'] = ccxt.bybit({
                    'apiKey': os.getenv('BYBIT_API_KEY'),
                    'secret': os.getenv('BYBIT_API_SECRET'),
                    'enableRateLimit': True,
                })
                logger.info("Bybit exchange initialized")
            except Exception as e:
                logger.error(f"Failed to initialize Bybit: {e}")
        
        # Binance (if configured)
        if os.getenv('BINANCE_API_KEY') and 'your_' not in os.getenv('BINANCE_API_KEY'):
            try:
                self.exchanges['binance'] = ccxt.binance({
                    'apiKey': os.getenv('BINANCE_API_KEY'),
                    'secret': os.getenv('BINANCE_API_SECRET'),
                    'enableRateLimit': True,
                })
                logger.info("Binance exchange initialized")
            except Exception as e:
                logger.error(f"Failed to initialize Binance: {e}")
    
    async def get_ticker(self, symbol: str, exchange: str = None) -> Dict[str, Any]:
        """Get ticker data for a symbol"""
        if exchange and exchange in self.exchanges:
            try:
                ticker = self.exchanges[exchange].fetch_ticker(symbol)
                return {
                    'exchange': exchange,
                    'symbol': symbol,
                    'price': ticker['last'],
                    'bid': ticker['bid'],
                    'ask': ticker['ask'],
                    'volume': ticker['baseVolume'],
                    'change_24h': ticker['percentage'],
                    'timestamp': datetime.now().isoformat()
                }
            except Exception as e:
                logger.error(f"Error fetching ticker from {exchange}: {e}")
                return None
        
        # Try all exchanges
        for ex_name, ex in self.exchanges.items():
            try:
                ticker = ex.fetch_ticker(symbol)
                return {
                    'exchange': ex_name,
                    'symbol': symbol,
                    'price': ticker['last'],
                    'bid': ticker['bid'],
                    'ask': ticker['ask'],
                    'volume': ticker['baseVolume'],
                    'change_24h': ticker['percentage'],
                    'timestamp': datetime.now().isoformat()
                }
            except:
                continue
        
        return None
    
    async def get_orderbook(self, symbol: str, exchange: str, limit: int = 20) -> Dict[str, Any]:
        """Get orderbook for a symbol"""
        if exchange not in self.exchanges:
            return None
        
        try:
            orderbook = self.exchanges[exchange].fetch_order_book(symbol, limit)
            return {
                'exchange': exchange,
                'symbol': symbol,
                'bids': orderbook['bids'][:limit],
                'asks': orderbook['asks'][:limit],
                'timestamp': datetime.now().isoformat()
            }
        except Exception as e:
            logger.error(f"Error fetching orderbook from {exchange}: {e}")
            return None
    
    async def get_balance(self, exchange: str) -> Dict[str, Any]:
        """Get account balance"""
        if exchange not in self.exchanges:
            return None
        
        try:
            balance = self.exchanges[exchange].fetch_balance()
            return {
                'exchange': exchange,
                'total': balance['total'],
                'free': balance['free'],
                'used': balance['used'],
                'timestamp': datetime.now().isoformat()
            }
        except Exception as e:
            logger.error(f"Error fetching balance from {exchange}: {e}")
            return None
    
    async def get_markets(self, exchange: str) -> List[Dict[str, Any]]:
        """Get all available markets"""
        if exchange not in self.exchanges:
            return []
        
        try:
            markets = self.exchanges[exchange].load_markets()
            return [
                {
                    'symbol': symbol,
                    'base': market['base'],
                    'quote': market['quote'],
                    'active': market.get('active', True)
                }
                for symbol, market in markets.items()
            ]
        except Exception as e:
            logger.error(f"Error fetching markets from {exchange}: {e}")
            return []
    
    async def place_order(
        self,
        exchange: str,
        symbol: str,
        side: str,
        order_type: str,
        amount: float,
        price: Optional[float] = None
    ) -> Dict[str, Any]:
        """Place an order"""
        if exchange not in self.exchanges:
            return {'success': False, 'error': 'Exchange not configured'}
        
        try:
            if order_type == 'market':
                order = self.exchanges[exchange].create_market_order(symbol, side, amount)
            else:
                order = self.exchanges[exchange].create_limit_order(symbol, side, amount, price)
            
            return {
                'success': True,
                'order_id': order['id'],
                'symbol': symbol,
                'side': side,
                'type': order_type,
                'amount': amount,
                'price': price,
                'status': order['status'],
                'timestamp': datetime.now().isoformat()
            }
        except Exception as e:
            logger.error(f"Error placing order on {exchange}: {e}")
            return {'success': False, 'error': str(e)}
    
    async def get_ohlcv(
        self,
        exchange: str,
        symbol: str,
        timeframe: str = '1h',
        limit: int = 100
    ) -> List[List]:
        """Get OHLCV candlestick data"""
        if exchange not in self.exchanges:
            return []
        
        try:
            ohlcv = self.exchanges[exchange].fetch_ohlcv(symbol, timeframe, limit=limit)
            return ohlcv
        except Exception as e:
            logger.error(f"Error fetching OHLCV from {exchange}: {e}")
            return []
    
    def get_available_exchanges(self) -> List[str]:
        """Get list of available exchanges"""
        return list(self.exchanges.keys())


# Global instance
exchange_manager = ExchangeManager()
