"""
APEX QUANTUM ULTRA - Technical Indicators Engine
==================================================
Professional technical analysis indicators
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Optional, Tuple
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)


class TechnicalIndicators:
    """Calculate technical indicators for trading"""

    @staticmethod
    def calculate_rsi(prices: List[float], period: int = 14) -> float:
        """Calculate Relative Strength Index"""
        if len(prices) < period + 1:
            return 50.0  # Neutral

        prices_array = np.array(prices)
        deltas = np.diff(prices_array)

        gains = np.where(deltas > 0, deltas, 0)
        losses = np.where(deltas < 0, -deltas, 0)

        avg_gain = np.mean(gains[-period:])
        avg_loss = np.mean(losses[-period:])

        if avg_loss == 0:
            return 100.0

        rs = avg_gain / avg_loss
        rsi = 100 - (100 / (1 + rs))

        return round(rsi, 2)

    @staticmethod
    def calculate_macd(prices: List[float], fast: int = 12, slow: int = 26, signal: int = 9) -> Dict:
        """Calculate MACD indicator"""
        if len(prices) < slow:
            return {'macd': 0, 'signal': 0, 'histogram': 0}

        prices_series = pd.Series(prices)

        # Calculate EMAs
        ema_fast = prices_series.ewm(span=fast, adjust=False).mean()
        ema_slow = prices_series.ewm(span=slow, adjust=False).mean()

        # MACD line
        macd_line = ema_fast - ema_slow

        # Signal line
        signal_line = macd_line.ewm(span=signal, adjust=False).mean()

        # Histogram
        histogram = macd_line - signal_line

        return {
            'macd': round(macd_line.iloc[-1], 2),
            'signal': round(signal_line.iloc[-1], 2),
            'histogram': round(histogram.iloc[-1], 2),
            'trend': 'BULLISH' if histogram.iloc[-1] > 0 else 'BEARISH'
        }

    @staticmethod
    def calculate_bollinger_bands(prices: List[float], period: int = 20, std_dev: int = 2) -> Dict:
        """Calculate Bollinger Bands"""
        if len(prices) < period:
            current_price = prices[-1] if prices else 0
            return {
                'upper': current_price * 1.02,
                'middle': current_price,
                'lower': current_price * 0.98,
                'bandwidth': 4.0
            }

        prices_series = pd.Series(prices)

        # Calculate SMA
        sma = prices_series.rolling(window=period).mean()

        # Calculate standard deviation
        std = prices_series.rolling(window=period).std()

        # Calculate bands
        upper_band = sma + (std * std_dev)
        lower_band = sma - (std * std_dev)

        # Bandwidth
        bandwidth = ((upper_band - lower_band) / sma * 100).iloc[-1]

        current_price = prices[-1]
        upper = upper_band.iloc[-1]
        middle = sma.iloc[-1]
        lower = lower_band.iloc[-1]

        # Determine position
        if current_price > upper:
            position = 'ABOVE_UPPER'
        elif current_price < lower:
            position = 'BELOW_LOWER'
        else:
            position = 'WITHIN_BANDS'

        return {
            'upper': round(upper, 2),
            'middle': round(middle, 2),
            'lower': round(lower, 2),
            'bandwidth': round(bandwidth, 2),
            'position': position
        }

    @staticmethod
    def calculate_ema(prices: List[float], period: int = 50) -> float:
        """Calculate Exponential Moving Average"""
        if len(prices) < period:
            return np.mean(prices) if prices else 0

        prices_series = pd.Series(prices)
        ema = prices_series.ewm(span=period, adjust=False).mean()

        return round(ema.iloc[-1], 2)

    @staticmethod
    def calculate_sma(prices: List[float], period: int = 200) -> float:
        """Calculate Simple Moving Average"""
        if len(prices) < period:
            return np.mean(prices) if prices else 0

        prices_series = pd.Series(prices)
        sma = prices_series.rolling(window=period).mean()

        return round(sma.iloc[-1], 2)

    @staticmethod
    def calculate_stochastic(highs: List[float], lows: List[float], closes: List[float],
                            period: int = 14, k_period: int = 3, d_period: int = 3) -> Dict:
        """Calculate Stochastic Oscillator"""
        if len(closes) < period:
            return {'k': 50, 'd': 50, 'signal': 'NEUTRAL'}

        # Calculate %K
        k_values = []
        for i in range(period - 1, len(closes)):
            highest_high = max(highs[i - period + 1:i + 1])
            lowest_low = min(lows[i - period + 1:i + 1])
            current_close = closes[i]

            if highest_high == lowest_low:
                k = 50
            else:
                k = ((current_close - lowest_low) / (highest_high - lowest_low)) * 100

            k_values.append(k)

        # Smooth %K to get final %K
        k_smooth = pd.Series(k_values).rolling(window=k_period).mean()

        # Calculate %D (signal line)
        d_values = k_smooth.rolling(window=d_period).mean()

        k_value = k_smooth.iloc[-1] if not pd.isna(k_smooth.iloc[-1]) else 50
        d_value = d_values.iloc[-1] if not pd.isna(d_values.iloc[-1]) else 50

        # Determine signal
        if k_value > 80:
            signal = 'OVERBOUGHT'
        elif k_value < 20:
            signal = 'OVERSOLD'
        else:
            signal = 'NEUTRAL'

        return {
            'k': round(k_value, 2),
            'd': round(d_value, 2),
            'signal': signal
        }

    @staticmethod
    def calculate_atr(highs: List[float], lows: List[float], closes: List[float], period: int = 14) -> float:
        """Calculate Average True Range (volatility)"""
        if len(closes) < 2:
            return 0

        true_ranges = []
        for i in range(1, len(closes)):
            high_low = highs[i] - lows[i]
            high_close = abs(highs[i] - closes[i - 1])
            low_close = abs(lows[i] - closes[i - 1])

            true_range = max(high_low, high_close, low_close)
            true_ranges.append(true_range)

        if len(true_ranges) < period:
            return round(np.mean(true_ranges), 2)

        atr = pd.Series(true_ranges).rolling(window=period).mean().iloc[-1]

        return round(atr, 2)

    @staticmethod
    def calculate_adx(highs: List[float], lows: List[float], closes: List[float], period: int = 14) -> Dict:
        """Calculate Average Directional Index (trend strength)"""
        if len(closes) < period + 1:
            return {'adx': 25, 'trend_strength': 'WEAK'}

        # Calculate True Range and Directional Movement
        plus_dm = []
        minus_dm = []

        for i in range(1, len(highs)):
            high_diff = highs[i] - highs[i - 1]
            low_diff = lows[i - 1] - lows[i]

            plus_dm_val = high_diff if high_diff > low_diff and high_diff > 0 else 0
            minus_dm_val = low_diff if low_diff > high_diff and low_diff > 0 else 0

            plus_dm.append(plus_dm_val)
            minus_dm.append(minus_dm_val)

        # Smooth DM values
        plus_dm_smooth = pd.Series(plus_dm).rolling(window=period).mean()
        minus_dm_smooth = pd.Series(minus_dm).rolling(window=period).mean()

        # Calculate ATR
        atr = TechnicalIndicators.calculate_atr(highs, lows, closes, period)

        if atr == 0:
            return {'adx': 25, 'trend_strength': 'WEAK'}

        # Calculate DI+ and DI-
        di_plus = (plus_dm_smooth / atr) * 100
        di_minus = (minus_dm_smooth / atr) * 100

        # Calculate DX
        dx = (abs(di_plus - di_minus) / (di_plus + di_minus)) * 100

        # Calculate ADX
        adx = dx.rolling(window=period).mean().iloc[-1] if len(dx) >= period else 25

        # Determine trend strength
        if adx < 25:
            strength = 'WEAK'
        elif adx < 50:
            strength = 'MODERATE'
        elif adx < 75:
            strength = 'STRONG'
        else:
            strength = 'VERY_STRONG'

        return {
            'adx': round(adx, 2),
            'trend_strength': strength,
            'di_plus': round(di_plus.iloc[-1], 2) if len(di_plus) > 0 else 0,
            'di_minus': round(di_minus.iloc[-1], 2) if len(di_minus) > 0 else 0
        }

    @staticmethod
    def calculate_volume_profile(prices: List[float], volumes: List[float], bins: int = 20) -> Dict:
        """Calculate Volume Profile"""
        if len(prices) < 10 or len(volumes) < 10:
            return {'poc': prices[-1] if prices else 0, 'value_area_high': 0, 'value_area_low': 0}

        price_min = min(prices)
        price_max = max(prices)
        price_range = price_max - price_min
        bin_size = price_range / bins

        # Create bins
        volume_at_price = {}
        for i in range(len(prices)):
            bin_index = int((prices[i] - price_min) / bin_size) if bin_size > 0 else 0
            bin_index = min(bin_index, bins - 1)
            bin_price = price_min + (bin_index * bin_size)

            if bin_price not in volume_at_price:
                volume_at_price[bin_price] = 0
            volume_at_price[bin_price] += volumes[i]

        # Find Point of Control (POC) - price with highest volume
        poc = max(volume_at_price, key=volume_at_price.get)

        # Calculate Value Area (70% of volume)
        total_volume = sum(volume_at_price.values())
        target_volume = total_volume * 0.7

        # Sort by volume
        sorted_prices = sorted(volume_at_price.items(), key=lambda x: x[1], reverse=True)

        value_area_volume = 0
        value_area_prices = []

        for price, volume in sorted_prices:
            value_area_prices.append(price)
            value_area_volume += volume
            if value_area_volume >= target_volume:
                break

        value_area_high = max(value_area_prices) if value_area_prices else poc
        value_area_low = min(value_area_prices) if value_area_prices else poc

        return {
            'poc': round(poc, 2),
            'value_area_high': round(value_area_high, 2),
            'value_area_low': round(value_area_low, 2),
            'volume_distribution': {round(k, 2): round(v, 2) for k, v in list(sorted_prices)[:5]}
        }

    @staticmethod
    def calculate_fibonacci_levels(high: float, low: float) -> Dict:
        """Calculate Fibonacci retracement levels"""
        diff = high - low

        return {
            'level_0': round(high, 2),
            'level_236': round(high - (diff * 0.236), 2),
            'level_382': round(high - (diff * 0.382), 2),
            'level_500': round(high - (diff * 0.5), 2),
            'level_618': round(high - (diff * 0.618), 2),
            'level_786': round(high - (diff * 0.786), 2),
            'level_100': round(low, 2)
        }

    @staticmethod
    def detect_support_resistance(prices: List[float], window: int = 20) -> Dict:
        """Detect support and resistance levels"""
        if len(prices) < window * 2:
            current = prices[-1] if prices else 0
            return {
                'resistance_levels': [current * 1.05, current * 1.10],
                'support_levels': [current * 0.95, current * 0.90]
            }

        prices_series = pd.Series(prices)

        # Find local maxima (resistance)
        resistance = []
        for i in range(window, len(prices) - window):
            if prices[i] == max(prices[i - window:i + window]):
                resistance.append(prices[i])

        # Find local minima (support)
        support = []
        for i in range(window, len(prices) - window):
            if prices[i] == min(prices[i - window:i + window]):
                support.append(prices[i])

        # Cluster similar levels
        def cluster_levels(levels, tolerance=0.02):
            if not levels:
                return []
            levels = sorted(levels)
            clusters = []
            current_cluster = [levels[0]]

            for level in levels[1:]:
                if abs(level - current_cluster[-1]) / current_cluster[-1] < tolerance:
                    current_cluster.append(level)
                else:
                    clusters.append(np.mean(current_cluster))
                    current_cluster = [level]

            clusters.append(np.mean(current_cluster))
            return [round(c, 2) for c in clusters]

        resistance_levels = cluster_levels(resistance)
        support_levels = cluster_levels(support)

        return {
            'resistance_levels': resistance_levels[-3:] if len(resistance_levels) > 0 else [prices[-1] * 1.05],
            'support_levels': support_levels[-3:] if len(support_levels) > 0 else [prices[-1] * 0.95],
            'current_price': round(prices[-1], 2) if prices else 0
        }


class IndicatorEngine:
    """Main engine for calculating all indicators"""

    def __init__(self):
        self.indicators = TechnicalIndicators()

    async def calculate_all_indicators(self, ohlcv_data: List[Dict]) -> Dict:
        """
        Calculate all technical indicators from OHLCV data

        Args:
            ohlcv_data: List of dicts with keys: open, high, low, close, volume, timestamp

        Returns:
            Dict with all calculated indicators
        """
        if not ohlcv_data or len(ohlcv_data) < 2:
            return self._get_default_indicators()

        # Extract arrays
        opens = [candle['open'] for candle in ohlcv_data]
        highs = [candle['high'] for candle in ohlcv_data]
        lows = [candle['low'] for candle in ohlcv_data]
        closes = [candle['close'] for candle in ohlcv_data]
        volumes = [candle['volume'] for candle in ohlcv_data]

        # Calculate all indicators
        rsi = self.indicators.calculate_rsi(closes, period=14)
        macd = self.indicators.calculate_macd(closes)
        bb = self.indicators.calculate_bollinger_bands(closes)
        ema_50 = self.indicators.calculate_ema(closes, period=50)
        sma_200 = self.indicators.calculate_sma(closes, period=200)
        stoch = self.indicators.calculate_stochastic(highs, lows, closes)
        atr = self.indicators.calculate_atr(highs, lows, closes)
        adx = self.indicators.calculate_adx(highs, lows, closes)
        volume_profile = self.indicators.calculate_volume_profile(closes, volumes)

        # Support/Resistance
        sr_levels = self.indicators.detect_support_resistance(closes)

        # Fibonacci levels
        period_high = max(highs[-100:]) if len(highs) >= 100 else max(highs)
        period_low = min(lows[-100:]) if len(lows) >= 100 else min(lows)
        fibonacci = self.indicators.calculate_fibonacci_levels(period_high, period_low)

        current_price = closes[-1]

        # Generate trading signals
        signals = self._generate_signals(rsi, macd, bb, current_price, ema_50, sma_200, stoch)

        return {
            'timestamp': datetime.now().isoformat(),
            'current_price': round(current_price, 2),
            'indicators': {
                'rsi': {
                    'value': rsi,
                    'signal': 'OVERBOUGHT' if rsi > 70 else ('OVERSOLD' if rsi < 30 else 'NEUTRAL')
                },
                'macd': macd,
                'bollinger_bands': bb,
                'ema_50': ema_50,
                'sma_200': sma_200,
                'stochastic': stoch,
                'atr': atr,
                'adx': adx
            },
            'levels': {
                'support_resistance': sr_levels,
                'fibonacci': fibonacci,
                'volume_profile': volume_profile
            },
            'signals': signals,
            'summary': self._generate_summary(signals)
        }

    def _generate_signals(self, rsi, macd, bb, price, ema_50, sma_200, stoch) -> Dict:
        """Generate trading signals from indicators"""
        signals = {
            'rsi': 'BUY' if rsi < 30 else ('SELL' if rsi > 70 else 'NEUTRAL'),
            'macd': macd['trend'],
            'bollinger': bb['position'],
            'moving_average': 'BULLISH' if price > ema_50 and ema_50 > sma_200 else 'BEARISH',
            'stochastic': stoch['signal']
        }

        # Count bullish/bearish signals
        bullish = sum(1 for s in [signals['rsi'], signals['macd'], signals['moving_average']]
                     if s in ['BUY', 'BULLISH'])
        bearish = sum(1 for s in [signals['rsi'], signals['macd'], signals['moving_average']]
                     if s in ['SELL', 'BEARISH'])

        if bullish > bearish:
            overall = 'BULLISH'
        elif bearish > bullish:
            overall = 'BEARISH'
        else:
            overall = 'NEUTRAL'

        signals['overall'] = overall
        signals['strength'] = abs(bullish - bearish) / 3  # 0 to 1

        return signals

    def _generate_summary(self, signals: Dict) -> str:
        """Generate text summary of technical analysis"""
        overall = signals['overall']
        strength = signals['strength']

        if strength > 0.66:
            strength_text = "strong"
        elif strength > 0.33:
            strength_text = "moderate"
        else:
            strength_text = "weak"

        return f"Technical analysis shows {strength_text} {overall.lower()} momentum"

    def _get_default_indicators(self) -> Dict:
        """Return default indicators when data is insufficient"""
        return {
            'timestamp': datetime.now().isoformat(),
            'current_price': 0,
            'indicators': {
                'rsi': {'value': 50, 'signal': 'NEUTRAL'},
                'macd': {'macd': 0, 'signal': 0, 'histogram': 0, 'trend': 'NEUTRAL'},
                'bollinger_bands': {'upper': 0, 'middle': 0, 'lower': 0, 'position': 'WITHIN_BANDS'},
                'ema_50': 0,
                'sma_200': 0,
                'stochastic': {'k': 50, 'd': 50, 'signal': 'NEUTRAL'},
                'atr': 0,
                'adx': {'adx': 25, 'trend_strength': 'WEAK'}
            },
            'levels': {
                'support_resistance': {'resistance_levels': [], 'support_levels': []},
                'fibonacci': {},
                'volume_profile': {'poc': 0}
            },
            'signals': {'overall': 'NEUTRAL', 'strength': 0},
            'summary': 'Insufficient data for technical analysis'
        }


# Global instance
indicator_engine = IndicatorEngine()
