"""
APEX QUANTUM ULTRA - ML Prediction Models
==========================================
Machine Learning models for price prediction and pattern recognition
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Optional, Tuple
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)


class PricePredictor:
    """Advanced price prediction using time series analysis"""

    def __init__(self):
        self.cache = {}
        self.cache_ttl = 600  # 10 minutes

    def predict_price(self, prices: List[float], periods: List[int] = [1, 4, 24, 168]) -> Dict:
        """
        Predict future prices using multiple methods

        Args:
            prices: Historical price data
            periods: Prediction horizons (in hours)

        Returns:
            Dict with predictions for each period
        """
        if len(prices) < 50:
            return self._get_default_predictions()

        # Use multiple prediction methods
        linear_pred = self._linear_regression_predict(prices, periods)
        momentum_pred = self._momentum_predict(prices, periods)
        mean_reversion_pred = self._mean_reversion_predict(prices, periods)

        # Weighted ensemble
        predictions = {}
        for period in periods:
            # Weight: 40% linear, 30% momentum, 30% mean reversion
            ensemble_price = (
                linear_pred[period] * 0.4 +
                momentum_pred[period] * 0.3 +
                mean_reversion_pred[period] * 0.3
            )

            # Calculate confidence based on price volatility
            volatility = np.std(prices[-50:]) / np.mean(prices[-50:])
            confidence = max(0.3, 1.0 - (volatility * 10))  # Higher volatility = lower confidence

            predictions[f"{period}h"] = {
                'predicted_price': round(ensemble_price, 2),
                'confidence': round(confidence, 3),
                'change_percent': round(((ensemble_price - prices[-1]) / prices[-1]) * 100, 2),
                'methods': {
                    'linear_regression': round(linear_pred[period], 2),
                    'momentum': round(momentum_pred[period], 2),
                    'mean_reversion': round(mean_reversion_pred[period], 2)
                }
            }

        return predictions

    def _linear_regression_predict(self, prices: List[float], periods: List[int]) -> Dict:
        """Simple linear regression prediction"""
        x = np.arange(len(prices))
        y = np.array(prices)

        # Calculate slope and intercept
        slope, intercept = np.polyfit(x, y, 1)

        predictions = {}
        for period in periods:
            future_x = len(prices) + period
            predicted = slope * future_x + intercept
            predictions[period] = predicted

        return predictions

    def _momentum_predict(self, prices: List[float], periods: List[int]) -> Dict:
        """Momentum-based prediction"""
        recent_prices = prices[-20:]  # Use last 20 periods
        momentum = (recent_prices[-1] - recent_prices[0]) / recent_prices[0]

        predictions = {}
        current_price = prices[-1]

        for period in periods:
            # Scale momentum by time period
            scaled_momentum = momentum * (period / 20)
            predicted = current_price * (1 + scaled_momentum)
            predictions[period] = predicted

        return predictions

    def _mean_reversion_predict(self, prices: List[float], periods: List[int]) -> Dict:
        """Mean reversion prediction"""
        # Calculate moving average
        ma_period = min(100, len(prices))
        moving_avg = np.mean(prices[-ma_period:])
        current_price = prices[-1]

        # Deviation from mean
        deviation = (current_price - moving_avg) / moving_avg

        predictions = {}
        for period in periods:
            # Assume gradual reversion to mean
            reversion_factor = 1 - (0.1 * (period / 24))  # 10% reversion per day
            predicted = current_price + (moving_avg - current_price) * (1 - reversion_factor)
            predictions[period] = predicted

        return predictions

    def _get_default_predictions(self) -> Dict:
        """Return default predictions when insufficient data"""
        return {
            '1h': {'predicted_price': 0, 'confidence': 0, 'change_percent': 0},
            '4h': {'predicted_price': 0, 'confidence': 0, 'change_percent': 0},
            '24h': {'predicted_price': 0, 'confidence': 0, 'change_percent': 0},
            '168h': {'predicted_price': 0, 'confidence': 0, 'change_percent': 0}
        }


class PatternRecognizer:
    """Recognize technical patterns in price data"""

    @staticmethod
    def detect_patterns(prices: List[float], highs: List[float], lows: List[float]) -> Dict:
        """
        Detect common chart patterns

        Returns:
            Dict with detected patterns and their confidence
        """
        if len(prices) < 20:
            return {'patterns': [], 'signals': []}

        patterns = []

        # Double Top/Bottom
        double_top = PatternRecognizer._detect_double_top(highs)
        if double_top:
            patterns.append({
                'pattern': 'DOUBLE_TOP',
                'signal': 'BEARISH',
                'confidence': double_top,
                'description': 'Double top pattern detected - potential reversal'
            })

        double_bottom = PatternRecognizer._detect_double_bottom(lows)
        if double_bottom:
            patterns.append({
                'pattern': 'DOUBLE_BOTTOM',
                'signal': 'BULLISH',
                'confidence': double_bottom,
                'description': 'Double bottom pattern detected - potential reversal'
            })

        # Head and Shoulders
        head_shoulders = PatternRecognizer._detect_head_shoulders(highs)
        if head_shoulders:
            patterns.append({
                'pattern': 'HEAD_AND_SHOULDERS',
                'signal': 'BEARISH',
                'confidence': head_shoulders,
                'description': 'Head and shoulders pattern - strong reversal signal'
            })

        # Triangle
        triangle = PatternRecognizer._detect_triangle(highs, lows)
        if triangle:
            patterns.append({
                'pattern': 'TRIANGLE',
                'signal': triangle['signal'],
                'confidence': triangle['confidence'],
                'description': f"{triangle['type']} triangle detected"
            })

        # Breakout
        breakout = PatternRecognizer._detect_breakout(prices, highs, lows)
        if breakout:
            patterns.append({
                'pattern': 'BREAKOUT',
                'signal': breakout['signal'],
                'confidence': breakout['confidence'],
                'description': f"Price breakout {breakout['direction']}"
            })

        # Overall signal
        if patterns:
            bullish = sum(1 for p in patterns if p['signal'] == 'BULLISH')
            bearish = sum(1 for p in patterns if p['signal'] == 'BEARISH')

            if bullish > bearish:
                overall_signal = 'BULLISH'
            elif bearish > bullish:
                overall_signal = 'BEARISH'
            else:
                overall_signal = 'NEUTRAL'
        else:
            overall_signal = 'NEUTRAL'

        return {
            'patterns': patterns,
            'pattern_count': len(patterns),
            'overall_signal': overall_signal,
            'timestamp': datetime.now().isoformat()
        }

    @staticmethod
    def _detect_double_top(highs: List[float]) -> Optional[float]:
        """Detect double top pattern"""
        if len(highs) < 20:
            return None

        # Find local maxima
        maxima = []
        for i in range(1, len(highs) - 1):
            if highs[i] > highs[i-1] and highs[i] > highs[i+1]:
                maxima.append((i, highs[i]))

        if len(maxima) < 2:
            return None

        # Check if last two maxima are similar
        last_two = maxima[-2:]
        price_diff = abs(last_two[0][1] - last_two[1][1]) / last_two[0][1]

        if price_diff < 0.02:  # Within 2%
            return 0.7  # Confidence

        return None

    @staticmethod
    def _detect_double_bottom(lows: List[float]) -> Optional[float]:
        """Detect double bottom pattern"""
        if len(lows) < 20:
            return None

        # Find local minima
        minima = []
        for i in range(1, len(lows) - 1):
            if lows[i] < lows[i-1] and lows[i] < lows[i+1]:
                minima.append((i, lows[i]))

        if len(minima) < 2:
            return None

        # Check if last two minima are similar
        last_two = minima[-2:]
        price_diff = abs(last_two[0][1] - last_two[1][1]) / last_two[0][1]

        if price_diff < 0.02:  # Within 2%
            return 0.7  # Confidence

        return None

    @staticmethod
    def _detect_head_shoulders(highs: List[float]) -> Optional[float]:
        """Detect head and shoulders pattern"""
        if len(highs) < 30:
            return None

        # Find three consecutive peaks
        maxima = []
        for i in range(5, len(highs) - 5):
            window = highs[i-5:i+5]
            if highs[i] == max(window):
                maxima.append((i, highs[i]))

        if len(maxima) < 3:
            return None

        # Check if middle peak is highest (head) and sides are similar (shoulders)
        last_three = maxima[-3:]
        left_shoulder = last_three[0][1]
        head = last_three[1][1]
        right_shoulder = last_three[2][1]

        if head > left_shoulder and head > right_shoulder:
            shoulder_diff = abs(left_shoulder - right_shoulder) / left_shoulder
            if shoulder_diff < 0.05:  # Shoulders within 5%
                return 0.8  # High confidence

        return None

    @staticmethod
    def _detect_triangle(highs: List[float], lows: List[float]) -> Optional[Dict]:
        """Detect triangle consolidation pattern"""
        if len(highs) < 20:
            return None

        recent_highs = highs[-20:]
        recent_lows = lows[-20:]

        # Check if highs are descending and lows are ascending
        high_trend = np.polyfit(range(len(recent_highs)), recent_highs, 1)[0]
        low_trend = np.polyfit(range(len(recent_lows)), recent_lows, 1)[0]

        # Symmetrical triangle
        if high_trend < 0 and low_trend > 0:
            return {
                'type': 'SYMMETRICAL',
                'signal': 'NEUTRAL',
                'confidence': 0.6
            }

        # Ascending triangle
        if abs(high_trend) < abs(low_trend) * 0.3 and low_trend > 0:
            return {
                'type': 'ASCENDING',
                'signal': 'BULLISH',
                'confidence': 0.65
            }

        # Descending triangle
        if abs(low_trend) < abs(high_trend) * 0.3 and high_trend < 0:
            return {
                'type': 'DESCENDING',
                'signal': 'BEARISH',
                'confidence': 0.65
            }

        return None

    @staticmethod
    def _detect_breakout(prices: List[float], highs: List[float], lows: List[float]) -> Optional[Dict]:
        """Detect price breakout"""
        if len(prices) < 20:
            return None

        current_price = prices[-1]
        recent_high = max(highs[-20:-1])
        recent_low = min(lows[-20:-1])

        # Breakout above
        if current_price > recent_high * 1.02:  # 2% above recent high
            return {
                'signal': 'BULLISH',
                'direction': 'UPWARD',
                'confidence': 0.75
            }

        # Breakdown below
        if current_price < recent_low * 0.98:  # 2% below recent low
            return {
                'signal': 'BEARISH',
                'direction': 'DOWNWARD',
                'confidence': 0.75
            }

        return None


class TrendAnalyzer:
    """Analyze market trends"""

    @staticmethod
    def analyze_trend(prices: List[float], period: int = 50) -> Dict:
        """
        Analyze price trend

        Returns:
            Dict with trend direction, strength, and duration
        """
        if len(prices) < period:
            return {
                'trend': 'INSUFFICIENT_DATA',
                'strength': 0,
                'duration': 0
            }

        recent_prices = prices[-period:]

        # Linear regression for trend
        x = np.arange(len(recent_prices))
        slope, intercept = np.polyfit(x, recent_prices, 1)

        # Normalize slope
        avg_price = np.mean(recent_prices)
        normalized_slope = (slope * period) / avg_price

        # Determine trend
        if normalized_slope > 0.05:
            trend = 'STRONG_UPTREND'
            strength = min(normalized_slope * 10, 1.0)
        elif normalized_slope > 0.02:
            trend = 'UPTREND'
            strength = normalized_slope * 10
        elif normalized_slope < -0.05:
            trend = 'STRONG_DOWNTREND'
            strength = min(abs(normalized_slope) * 10, 1.0)
        elif normalized_slope < -0.02:
            trend = 'DOWNTREND'
            strength = abs(normalized_slope) * 10
        else:
            trend = 'SIDEWAYS'
            strength = 0.5

        # Calculate trend duration (how many consecutive periods)
        duration = TrendAnalyzer._calculate_trend_duration(prices)

        # R-squared for trend reliability
        predicted = slope * x + intercept
        ss_res = np.sum((recent_prices - predicted) ** 2)
        ss_tot = np.sum((recent_prices - np.mean(recent_prices)) ** 2)
        r_squared = 1 - (ss_res / ss_tot) if ss_tot != 0 else 0

        return {
            'trend': trend,
            'strength': round(strength, 3),
            'duration_periods': duration,
            'slope': round(slope, 4),
            'reliability': round(r_squared, 3),
            'current_price': round(prices[-1], 2),
            'predicted_next': round(slope * len(recent_prices) + intercept, 2)
        }

    @staticmethod
    def _calculate_trend_duration(prices: List[float]) -> int:
        """Calculate how long the current trend has been active"""
        if len(prices) < 10:
            return 0

        current_trend = 1 if prices[-1] > prices[-2] else -1
        duration = 1

        for i in range(len(prices) - 2, max(len(prices) - 100, 0), -1):
            trend = 1 if prices[i] > prices[i-1] else -1
            if trend == current_trend:
                duration += 1
            else:
                break

        return duration


# Global instances
price_predictor = PricePredictor()
pattern_recognizer = PatternRecognizer()
trend_analyzer = TrendAnalyzer()
