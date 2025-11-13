"""
APEX QUANTUM ULTRA - ALERT SYSTEM
==================================
Comprehensive alert management for price, whale, and technical indicators
"""

from typing import Dict, List, Optional, Any, Callable
from enum import Enum
from datetime import datetime, timedelta
from dataclasses import dataclass, field
import asyncio
import logging
import json
import uuid
from collections import defaultdict

logger = logging.getLogger(__name__)


class AlertType(Enum):
    """Types of alerts supported"""
    PRICE = "price"
    PRICE_CHANGE = "price_change"
    VOLUME = "volume"
    WHALE = "whale"
    TECHNICAL_INDICATOR = "technical_indicator"
    MARKET_CAP = "market_cap"
    LIQUIDITY = "liquidity"
    CUSTOM = "custom"


class AlertCondition(Enum):
    """Alert trigger conditions"""
    ABOVE = "above"
    BELOW = "below"
    CROSSES_ABOVE = "crosses_above"
    CROSSES_BELOW = "crosses_below"
    EQUALS = "equals"
    PERCENT_CHANGE = "percent_change"
    RANGE = "range"


@dataclass
class Alert:
    """Alert configuration"""
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    type: AlertType = AlertType.PRICE
    symbol: str = ""
    condition: AlertCondition = AlertCondition.ABOVE
    threshold: float = 0
    threshold_upper: Optional[float] = None  # For range conditions
    message: str = ""
    enabled: bool = True
    triggered: bool = False
    trigger_count: int = 0
    last_triggered: Optional[datetime] = None
    created_at: datetime = field(default_factory=datetime.now)
    expires_at: Optional[datetime] = None
    cooldown_minutes: int = 5  # Minimum time between triggers
    metadata: Dict[str, Any] = field(default_factory=dict)
    notification_channels: List[str] = field(default_factory=list)  # email, webhook, telegram, etc.

    def to_dict(self) -> Dict[str, Any]:
        return {
            'id': self.id,
            'user_id': self.user_id,
            'type': self.type.value,
            'symbol': self.symbol,
            'condition': self.condition.value,
            'threshold': self.threshold,
            'threshold_upper': self.threshold_upper,
            'message': self.message,
            'enabled': self.enabled,
            'triggered': self.triggered,
            'trigger_count': self.trigger_count,
            'last_triggered': self.last_triggered.isoformat() if self.last_triggered else None,
            'created_at': self.created_at.isoformat(),
            'expires_at': self.expires_at.isoformat() if self.expires_at else None,
            'cooldown_minutes': self.cooldown_minutes,
            'metadata': self.metadata,
            'notification_channels': self.notification_channels
        }


class AlertManager:
    """
    Comprehensive alert management system
    """

    def __init__(self, config: Optional[Dict[str, Any]] = None):
        self.config = config or {}
        self.alerts: Dict[str, Alert] = {}
        self.alert_history: List[Dict[str, Any]] = []
        self.notification_handlers: Dict[str, Callable] = {}
        self.running = False
        self.check_interval = 1  # Check alerts every second
        self._last_values: Dict[str, float] = {}  # For cross conditions

        # Initialize notification handlers
        self._initialize_notification_handlers()

    def _initialize_notification_handlers(self):
        """Setup notification handlers"""
        # Console logger (always available)
        self.notification_handlers['console'] = self._notify_console

        # Email handler (if configured)
        if self.config.get('email'):
            self.notification_handlers['email'] = self._notify_email

        # Webhook handler
        self.notification_handlers['webhook'] = self._notify_webhook

        # Telegram handler (if configured)
        if self.config.get('telegram'):
            self.notification_handlers['telegram'] = self._notify_telegram

    def create_alert(self, alert_config: Dict[str, Any]) -> Alert:
        """
        Create a new alert

        Args:
            alert_config: Alert configuration dictionary

        Returns:
            Created Alert object
        """
        try:
            # Parse alert type and condition
            alert_type = AlertType(alert_config.get('type', 'price'))
            condition = AlertCondition(alert_config.get('condition', 'above'))

            # Create alert object
            alert = Alert(
                user_id=alert_config.get('user_id'),
                type=alert_type,
                symbol=alert_config.get('symbol', ''),
                condition=condition,
                threshold=float(alert_config.get('threshold', 0)),
                threshold_upper=float(alert_config['threshold_upper']) if alert_config.get('threshold_upper') else None,
                message=alert_config.get('message', ''),
                cooldown_minutes=alert_config.get('cooldown_minutes', 5),
                metadata=alert_config.get('metadata', {}),
                notification_channels=alert_config.get('notification_channels', ['console'])
            )

            # Set expiration if provided
            if alert_config.get('expires_in_hours'):
                alert.expires_at = datetime.now() + timedelta(hours=alert_config['expires_in_hours'])

            # Store alert
            self.alerts[alert.id] = alert

            logger.info(f"Created alert {alert.id} for {alert.symbol}")
            return alert

        except Exception as e:
            logger.error(f"Error creating alert: {e}")
            raise

    def update_alert(self, alert_id: str, updates: Dict[str, Any]) -> Optional[Alert]:
        """Update an existing alert"""
        if alert_id not in self.alerts:
            return None

        alert = self.alerts[alert_id]

        # Update fields
        for key, value in updates.items():
            if hasattr(alert, key):
                setattr(alert, key, value)

        return alert

    def delete_alert(self, alert_id: str) -> bool:
        """Delete an alert"""
        if alert_id in self.alerts:
            del self.alerts[alert_id]
            logger.info(f"Deleted alert {alert_id}")
            return True
        return False

    def get_alert(self, alert_id: str) -> Optional[Alert]:
        """Get a specific alert"""
        return self.alerts.get(alert_id)

    def get_alerts(
        self,
        user_id: Optional[str] = None,
        symbol: Optional[str] = None,
        enabled_only: bool = False
    ) -> List[Alert]:
        """
        Get alerts with optional filters

        Args:
            user_id: Filter by user ID
            symbol: Filter by symbol
            enabled_only: Only return enabled alerts

        Returns:
            List of matching alerts
        """
        alerts = list(self.alerts.values())

        if user_id:
            alerts = [a for a in alerts if a.user_id == user_id]

        if symbol:
            alerts = [a for a in alerts if a.symbol == symbol]

        if enabled_only:
            alerts = [a for a in alerts if a.enabled]

        return alerts

    async def check_alerts(self, market_data: Dict[str, Any]):
        """
        Check all alerts against current market data

        Args:
            market_data: Dictionary with current market data
        """
        try:
            for alert in list(self.alerts.values()):
                # Skip disabled alerts
                if not alert.enabled:
                    continue

                # Skip if expired
                if alert.expires_at and datetime.now() > alert.expires_at:
                    alert.enabled = False
                    continue

                # Skip if in cooldown
                if alert.last_triggered:
                    cooldown_end = alert.last_triggered + timedelta(minutes=alert.cooldown_minutes)
                    if datetime.now() < cooldown_end:
                        continue

                # Check alert condition
                should_trigger = await self._check_alert_condition(alert, market_data)

                if should_trigger:
                    await self._trigger_alert(alert, market_data)

        except Exception as e:
            logger.error(f"Error checking alerts: {e}")

    async def _check_alert_condition(self, alert: Alert, market_data: Dict[str, Any]) -> bool:
        """
        Check if alert condition is met

        Args:
            alert: Alert to check
            market_data: Current market data

        Returns:
            True if alert should trigger
        """
        try:
            # Get current value based on alert type
            current_value = self._get_current_value(alert, market_data)
            if current_value is None:
                return False

            # Store for cross condition checks
            last_value = self._last_values.get(f"{alert.symbol}_{alert.type.value}")
            self._last_values[f"{alert.symbol}_{alert.type.value}"] = current_value

            # Check condition
            if alert.condition == AlertCondition.ABOVE:
                return current_value > alert.threshold

            elif alert.condition == AlertCondition.BELOW:
                return current_value < alert.threshold

            elif alert.condition == AlertCondition.CROSSES_ABOVE:
                if last_value is not None:
                    return last_value <= alert.threshold < current_value
                return False

            elif alert.condition == AlertCondition.CROSSES_BELOW:
                if last_value is not None:
                    return last_value >= alert.threshold > current_value
                return False

            elif alert.condition == AlertCondition.EQUALS:
                tolerance = alert.metadata.get('tolerance', 0.01)
                return abs(current_value - alert.threshold) <= tolerance

            elif alert.condition == AlertCondition.PERCENT_CHANGE:
                if last_value is not None and last_value > 0:
                    change_percent = ((current_value - last_value) / last_value) * 100
                    return abs(change_percent) >= alert.threshold
                return False

            elif alert.condition == AlertCondition.RANGE:
                if alert.threshold_upper is not None:
                    return alert.threshold <= current_value <= alert.threshold_upper
                return False

            return False

        except Exception as e:
            logger.error(f"Error checking alert condition: {e}")
            return False

    def _get_current_value(self, alert: Alert, market_data: Dict[str, Any]) -> Optional[float]:
        """Get current value for alert type"""
        try:
            symbol_data = market_data.get('prices', {}).get(alert.symbol)
            if not symbol_data:
                return None

            if alert.type == AlertType.PRICE:
                return symbol_data.get('price')

            elif alert.type == AlertType.PRICE_CHANGE:
                return symbol_data.get('change_24h')

            elif alert.type == AlertType.VOLUME:
                return symbol_data.get('volume')

            elif alert.type == AlertType.MARKET_CAP:
                return symbol_data.get('market_cap')

            elif alert.type == AlertType.LIQUIDITY:
                return symbol_data.get('liquidity')

            elif alert.type == AlertType.TECHNICAL_INDICATOR:
                indicator_name = alert.metadata.get('indicator')
                indicators = market_data.get('technical_indicators', {}).get(alert.symbol, {})
                return indicators.get(indicator_name)

            elif alert.type == AlertType.WHALE:
                whale_data = market_data.get('whale_activity', {}).get(alert.symbol)
                if whale_data:
                    return whale_data.get('transaction_value')

            return None

        except Exception as e:
            logger.error(f"Error getting current value: {e}")
            return None

    async def _trigger_alert(self, alert: Alert, market_data: Dict[str, Any]):
        """
        Trigger an alert and send notifications

        Args:
            alert: Alert that triggered
            market_data: Current market data
        """
        try:
            # Update alert state
            alert.triggered = True
            alert.trigger_count += 1
            alert.last_triggered = datetime.now()

            # Get current value
            current_value = self._get_current_value(alert, market_data)

            # Create alert notification
            notification = {
                'alert_id': alert.id,
                'type': alert.type.value,
                'symbol': alert.symbol,
                'condition': alert.condition.value,
                'threshold': alert.threshold,
                'current_value': current_value,
                'message': alert.message or self._generate_alert_message(alert, current_value),
                'timestamp': datetime.now().isoformat(),
                'trigger_count': alert.trigger_count
            }

            # Add to history
            self.alert_history.append(notification)

            # Send notifications
            for channel in alert.notification_channels:
                handler = self.notification_handlers.get(channel)
                if handler:
                    try:
                        await handler(notification)
                    except Exception as e:
                        logger.error(f"Error sending notification to {channel}: {e}")

            logger.info(f"Alert {alert.id} triggered for {alert.symbol}")

        except Exception as e:
            logger.error(f"Error triggering alert: {e}")

    def _generate_alert_message(self, alert: Alert, current_value: float) -> str:
        """Generate default alert message"""
        return (
            f"ALERT: {alert.symbol} {alert.type.value} {alert.condition.value} {alert.threshold}. "
            f"Current value: {current_value}"
        )

    async def _notify_console(self, notification: Dict[str, Any]):
        """Send notification to console"""
        logger.info(f"ALERT: {notification['message']}")

    async def _notify_email(self, notification: Dict[str, Any]):
        """Send notification via email"""
        # Implementation would use SMTP or email service
        logger.info(f"Email notification: {notification['message']}")

    async def _notify_webhook(self, notification: Dict[str, Any]):
        """Send notification to webhook"""
        # Implementation would POST to webhook URL
        logger.info(f"Webhook notification: {notification['message']}")

    async def _notify_telegram(self, notification: Dict[str, Any]):
        """Send notification via Telegram"""
        # Implementation would use Telegram Bot API
        logger.info(f"Telegram notification: {notification['message']}")

    def get_alert_history(
        self,
        user_id: Optional[str] = None,
        symbol: Optional[str] = None,
        limit: int = 100
    ) -> List[Dict[str, Any]]:
        """
        Get alert history with optional filters

        Args:
            user_id: Filter by user ID
            symbol: Filter by symbol
            limit: Maximum number of records

        Returns:
            List of triggered alerts
        """
        history = self.alert_history

        if symbol:
            history = [h for h in history if h.get('symbol') == symbol]

        # Sort by timestamp (most recent first)
        history = sorted(history, key=lambda x: x['timestamp'], reverse=True)

        return history[:limit]

    def clear_history(self):
        """Clear alert history"""
        self.alert_history = []

    async def start(self):
        """Start the alert monitoring loop"""
        self.running = True
        logger.info("Alert manager started")

    async def stop(self):
        """Stop the alert monitoring loop"""
        self.running = False
        logger.info("Alert manager stopped")

    def get_statistics(self) -> Dict[str, Any]:
        """Get alert system statistics"""
        total_alerts = len(self.alerts)
        enabled_alerts = len([a for a in self.alerts.values() if a.enabled])
        triggered_alerts = len([a for a in self.alerts.values() if a.triggered])

        return {
            'total_alerts': total_alerts,
            'enabled_alerts': enabled_alerts,
            'triggered_alerts': triggered_alerts,
            'alert_history_count': len(self.alert_history),
            'alerts_by_type': self._count_by_type(),
            'alerts_by_symbol': self._count_by_symbol()
        }

    def _count_by_type(self) -> Dict[str, int]:
        """Count alerts by type"""
        counts = defaultdict(int)
        for alert in self.alerts.values():
            counts[alert.type.value] += 1
        return dict(counts)

    def _count_by_symbol(self) -> Dict[str, int]:
        """Count alerts by symbol"""
        counts = defaultdict(int)
        for alert in self.alerts.values():
            counts[alert.symbol] += 1
        return dict(counts)
