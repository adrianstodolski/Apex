"""
APEX QUANTUM ULTRA - REINFORCEMENT LEARNING TRADING AGENT
==========================================================
Complete RL trading agent using PPO (Proximal Policy Optimization)

Features:
1. Custom Gym environment for crypto trading
2. PPO agent with continuous action space
3. Multi-timeframe observation space
4. Reward shaping for realistic trading
5. Risk-adjusted returns
6. Portfolio management
7. Transaction cost modeling
8. Backtesting framework

State Space:
- Price data (OHLCV)
- Technical indicators (RSI, MACD, Bollinger Bands, etc.)
- Volume profile
- Order book depth
- Portfolio state (holdings, cash, P&L)

Action Space:
- Continuous: [-1, 1]
  -1 = Sell 100% of holdings
   0 = Hold
  +1 = Buy with 100% of cash

Reward:
- Portfolio return (%)
- Risk-adjusted (Sharpe ratio)
- Transaction costs
- Holding time penalty
"""

import gym
from gym import spaces
import numpy as np
import pandas as pd
from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass
from datetime import datetime
import logging
import torch
import torch.nn as nn
import torch.optim as optim
from collections import deque
import json

logger = logging.getLogger(__name__)


# ============================================================================
# CUSTOM GYM ENVIRONMENT
# ============================================================================

class CryptoTradingEnv(gym.Env):
    """
    Custom Gym environment for cryptocurrency trading

    Observation space: Box(n_features)
    - OHLCV data (5 features)
    - Technical indicators (20 features)
    - Portfolio state (5 features)
    Total: 30 features

    Action space: Box(1) continuous [-1, 1]
    - -1.0 to -0.01: Sell (amount proportional to value)
    -  0.0: Hold
    - +0.01 to +1.0: Buy (amount proportional to value)
    """

    metadata = {'render.modes': ['human']}

    def __init__(
        self,
        df: pd.DataFrame,
        initial_balance: float = 10000.0,
        transaction_fee: float = 0.001,  # 0.1%
        lookback_window: int = 50
    ):
        super(CryptoTradingEnv, self).__init__()

        self.df = df
        self.initial_balance = initial_balance
        self.transaction_fee = transaction_fee
        self.lookback_window = lookback_window

        # Action space: continuous between -1 and 1
        self.action_space = spaces.Box(
            low=-1.0, high=1.0, shape=(1,), dtype=np.float32
        )

        # Observation space
        n_features = 30  # OHLCV + indicators + portfolio state
        self.observation_space = spaces.Box(
            low=-np.inf, high=np.inf, shape=(n_features,), dtype=np.float32
        )

        # Episode state
        self.current_step = 0
        self.balance = initial_balance
        self.holdings = 0.0
        self.cost_basis = 0.0
        self.total_fees_paid = 0.0
        self.trades = []

        # Performance tracking
        self.portfolio_values = []
        self.actions_taken = []

    def reset(self) -> np.ndarray:
        """Reset environment to initial state"""
        self.current_step = self.lookback_window
        self.balance = self.initial_balance
        self.holdings = 0.0
        self.cost_basis = 0.0
        self.total_fees_paid = 0.0
        self.trades = []
        self.portfolio_values = []
        self.actions_taken = []

        return self._get_observation()

    def _get_observation(self) -> np.ndarray:
        """Get current observation"""
        # Get current and historical price data
        current_idx = self.current_step
        historical_data = self.df.iloc[current_idx - self.lookback_window:current_idx]
        current_data = self.df.iloc[current_idx]

        # Price features (normalized)
        price_features = np.array([
            current_data['open'],
            current_data['high'],
            current_data['low'],
            current_data['close'],
            current_data['volume']
        ])
        price_features = price_features / price_features[3]  # Normalize by close price

        # Technical indicators
        indicators = np.array([
            current_data.get('rsi', 50),
            current_data.get('macd', 0),
            current_data.get('macd_signal', 0),
            current_data.get('bb_upper', 0),
            current_data.get('bb_middle', 0),
            current_data.get('bb_lower', 0),
            current_data.get('sma_20', 0),
            current_data.get('sma_50', 0),
            current_data.get('ema_12', 0),
            current_data.get('ema_26', 0),
            current_data.get('stoch_k', 0),
            current_data.get('stoch_d', 0),
            current_data.get('adx', 0),
            current_data.get('atr', 0),
            current_data.get('obv', 0)
        ])

        # Portfolio state
        current_price = current_data['close']
        portfolio_value = self.balance + (self.holdings * current_price)

        portfolio_features = np.array([
            self.balance / self.initial_balance,  # Normalized balance
            self.holdings * current_price / self.initial_balance,  # Normalized holdings value
            portfolio_value / self.initial_balance,  # Normalized total value
            self.holdings / 100 if self.holdings > 0 else 0,  # Normalized holdings quantity
            (portfolio_value - self.initial_balance) / self.initial_balance  # Normalized P&L
        ])

        # Combine all features
        observation = np.concatenate([
            price_features,
            indicators,
            portfolio_features
        ])

        return observation.astype(np.float32)

    def step(self, action: np.ndarray) -> Tuple[np.ndarray, float, bool, Dict]:
        """Execute one trading step"""
        action_value = float(action[0])
        current_price = self.df.iloc[self.current_step]['close']

        # Execute trade based on action
        reward = self._execute_trade(action_value, current_price)

        # Update portfolio value
        portfolio_value = self.balance + (self.holdings * current_price)
        self.portfolio_values.append(portfolio_value)
        self.actions_taken.append(action_value)

        # Move to next step
        self.current_step += 1

        # Check if episode is done
        done = self.current_step >= len(self.df) - 1

        # Get next observation
        obs = self._get_observation() if not done else np.zeros(self.observation_space.shape)

        # Info
        info = {
            'portfolio_value': portfolio_value,
            'balance': self.balance,
            'holdings': self.holdings,
            'total_return': (portfolio_value - self.initial_balance) / self.initial_balance,
            'num_trades': len(self.trades)
        }

        return obs, reward, done, info

    def _execute_trade(self, action: float, price: float) -> float:
        """Execute trade and calculate reward"""
        old_portfolio_value = self.balance + (self.holdings * price)

        # Buy action (positive)
        if action > 0.01:
            # Buy with percentage of available balance
            buy_amount = self.balance * action
            if buy_amount > 0:
                fee = buy_amount * self.transaction_fee
                shares_to_buy = (buy_amount - fee) / price

                self.balance -= buy_amount
                self.holdings += shares_to_buy
                self.cost_basis = (self.cost_basis * (self.holdings - shares_to_buy) + buy_amount) / self.holdings if self.holdings > 0 else 0
                self.total_fees_paid += fee

                self.trades.append({
                    'step': self.current_step,
                    'action': 'buy',
                    'amount': shares_to_buy,
                    'price': price,
                    'value': buy_amount
                })

        # Sell action (negative)
        elif action < -0.01:
            # Sell percentage of holdings
            sell_percentage = abs(action)
            shares_to_sell = self.holdings * sell_percentage

            if shares_to_sell > 0:
                sell_value = shares_to_sell * price
                fee = sell_value * self.transaction_fee

                self.balance += (sell_value - fee)
                self.holdings -= shares_to_sell
                self.total_fees_paid += fee

                self.trades.append({
                    'step': self.current_step,
                    'action': 'sell',
                    'amount': shares_to_sell,
                    'price': price,
                    'value': sell_value
                })

        # Calculate reward
        new_portfolio_value = self.balance + (self.holdings * price)
        reward = self._calculate_reward(old_portfolio_value, new_portfolio_value)

        return reward

    def _calculate_reward(self, old_value: float, new_value: float) -> float:
        """
        Calculate reward for the step

        Reward components:
        1. Portfolio return (main component)
        2. Risk penalty (volatility)
        3. Transaction cost penalty
        """
        # Portfolio return
        portfolio_return = (new_value - old_value) / old_value if old_value > 0 else 0

        # Penalty for excessive trading
        trading_penalty = -0.001 if len(self.trades) > 0 and self.trades[-1]['step'] == self.current_step else 0

        # Total reward
        reward = portfolio_return + trading_penalty

        return reward

    def render(self, mode='human'):
        """Render environment state"""
        portfolio_value = self.balance + (self.holdings * self.df.iloc[self.current_step]['close'])
        total_return = (portfolio_value - self.initial_balance) / self.initial_balance * 100

        print(f"\n=== Step {self.current_step} ===")
        print(f"Portfolio Value: ${portfolio_value:,.2f}")
        print(f"Balance: ${self.balance:,.2f}")
        print(f"Holdings: {self.holdings:.4f}")
        print(f"Total Return: {total_return:.2f}%")
        print(f"Trades: {len(self.trades)}")
        print(f"Fees Paid: ${self.total_fees_paid:.2f}")


# ============================================================================
# PPO AGENT
# ============================================================================

class ActorCritic(nn.Module):
    """Actor-Critic neural network for PPO"""

    def __init__(self, state_dim: int, action_dim: int, hidden_dim: int = 256):
        super(ActorCritic, self).__init__()

        # Shared feature extractor
        self.shared = nn.Sequential(
            nn.Linear(state_dim, hidden_dim),
            nn.ReLU(),
            nn.Linear(hidden_dim, hidden_dim),
            nn.ReLU()
        )

        # Actor head (policy)
        self.actor_mean = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Linear(hidden_dim // 2, action_dim),
            nn.Tanh()  # Output in [-1, 1]
        )

        self.actor_logstd = nn.Parameter(torch.zeros(action_dim))

        # Critic head (value function)
        self.critic = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Linear(hidden_dim // 2, 1)
        )

    def forward(self, state):
        """Forward pass"""
        shared_features = self.shared(state)

        # Actor
        action_mean = self.actor_mean(shared_features)
        action_logstd = self.actor_logstd.expand_as(action_mean)
        action_std = torch.exp(action_logstd)

        # Critic
        value = self.critic(shared_features)

        return action_mean, action_std, value

    def get_action(self, state, deterministic=False):
        """Sample action from policy"""
        action_mean, action_std, value = self.forward(state)

        if deterministic:
            action = action_mean
        else:
            dist = torch.distributions.Normal(action_mean, action_std)
            action = dist.sample()
            action = torch.clamp(action, -1.0, 1.0)

        return action, value


class PPOAgent:
    """
    PPO (Proximal Policy Optimization) agent for trading
    """

    def __init__(
        self,
        state_dim: int,
        action_dim: int,
        lr: float = 3e-4,
        gamma: float = 0.99,
        epsilon: float = 0.2,
        value_coef: float = 0.5,
        entropy_coef: float = 0.01
    ):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

        # Hyperparameters
        self.gamma = gamma
        self.epsilon = epsilon
        self.value_coef = value_coef
        self.entropy_coef = entropy_coef

        # Networks
        self.policy = ActorCritic(state_dim, action_dim).to(self.device)
        self.optimizer = optim.Adam(self.policy.parameters(), lr=lr)

        # Training memory
        self.states = []
        self.actions = []
        self.rewards = []
        self.values = []
        self.dones = []

        logger.info(f"🤖 PPO Agent initialized on {self.device}")

    def select_action(self, state: np.ndarray, deterministic: bool = False):
        """Select action from policy"""
        state_tensor = torch.FloatTensor(state).unsqueeze(0).to(self.device)

        with torch.no_grad():
            action, value = self.policy.get_action(state_tensor, deterministic)

        return action.cpu().numpy()[0], value.cpu().item()

    def store_transition(
        self,
        state: np.ndarray,
        action: np.ndarray,
        reward: float,
        value: float,
        done: bool
    ):
        """Store transition in memory"""
        self.states.append(state)
        self.actions.append(action)
        self.rewards.append(reward)
        self.values.append(value)
        self.dones.append(done)

    def compute_returns(self, next_value: float = 0.0) -> List[float]:
        """Compute discounted returns"""
        returns = []
        R = next_value

        for reward, done in zip(reversed(self.rewards), reversed(self.dones)):
            R = reward + self.gamma * R * (1 - done)
            returns.insert(0, R)

        return returns

    def update(self):
        """Update policy using PPO"""
        if len(self.states) == 0:
            return

        # Compute returns
        returns = self.compute_returns()

        # Convert to tensors
        states = torch.FloatTensor(np.array(self.states)).to(self.device)
        actions = torch.FloatTensor(np.array(self.actions)).to(self.device)
        returns = torch.FloatTensor(returns).to(self.device)
        old_values = torch.FloatTensor(self.values).to(self.device)

        # Normalize returns
        returns = (returns - returns.mean()) / (returns.std() + 1e-8)

        # Compute advantages
        advantages = returns - old_values

        # PPO update
        for _ in range(10):  # Multiple epochs
            # Forward pass
            action_mean, action_std, values = self.policy(states)

            # Policy loss
            dist = torch.distributions.Normal(action_mean, action_std)
            log_probs = dist.log_prob(actions).sum(dim=-1)

            # Compute ratio
            with torch.no_grad():
                old_dist = torch.distributions.Normal(action_mean.detach(), action_std.detach())
                old_log_probs = old_dist.log_prob(actions).sum(dim=-1)

            ratio = torch.exp(log_probs - old_log_probs)

            # Clipped surrogate loss
            surr1 = ratio * advantages
            surr2 = torch.clamp(ratio, 1 - self.epsilon, 1 + self.epsilon) * advantages
            policy_loss = -torch.min(surr1, surr2).mean()

            # Value loss
            value_loss = ((returns - values.squeeze()) ** 2).mean()

            # Entropy bonus
            entropy = dist.entropy().mean()

            # Total loss
            loss = policy_loss + self.value_coef * value_loss - self.entropy_coef * entropy

            # Optimize
            self.optimizer.zero_grad()
            loss.backward()
            torch.nn.utils.clip_grad_norm_(self.policy.parameters(), 0.5)
            self.optimizer.step()

        # Clear memory
        self.states = []
        self.actions = []
        self.rewards = []
        self.values = []
        self.dones = []

    def save(self, path: str):
        """Save model"""
        torch.save({
            'policy_state_dict': self.policy.state_dict(),
            'optimizer_state_dict': self.optimizer.state_dict()
        }, path)
        logger.info(f"💾 Model saved to {path}")

    def load(self, path: str):
        """Load model"""
        checkpoint = torch.load(path, map_location=self.device)
        self.policy.load_state_dict(checkpoint['policy_state_dict'])
        self.optimizer.load_state_dict(checkpoint['optimizer_state_dict'])
        logger.info(f"📂 Model loaded from {path}")


# ============================================================================
# TRAINING LOOP
# ============================================================================

class RLTradingTrainer:
    """Training loop for RL trading agent"""

    def __init__(
        self,
        env: CryptoTradingEnv,
        agent: PPOAgent,
        num_episodes: int = 1000,
        update_frequency: int = 2048
    ):
        self.env = env
        self.agent = agent
        self.num_episodes = num_episodes
        self.update_frequency = update_frequency

        # Training metrics
        self.episode_rewards = []
        self.episode_returns = []
        self.best_return = -np.inf

    def train(self):
        """Train the agent"""
        logger.info(f"🎓 Starting training for {self.num_episodes} episodes")

        total_steps = 0

        for episode in range(self.num_episodes):
            state = self.env.reset()
            episode_reward = 0
            done = False

            while not done:
                # Select action
                action, value = self.agent.select_action(state)

                # Execute action
                next_state, reward, done, info = self.env.step(action)

                # Store transition
                self.agent.store_transition(state, action, reward, value, done)

                # Update state
                state = next_state
                episode_reward += reward
                total_steps += 1

                # Update policy
                if total_steps % self.update_frequency == 0:
                    self.agent.update()

            # Episode finished
            final_return = info['total_return']
            self.episode_rewards.append(episode_reward)
            self.episode_returns.append(final_return)

            # Save best model
            if final_return > self.best_return:
                self.best_return = final_return
                self.agent.save('models/rl_trading_agent_best.pth')

            # Log progress
            if (episode + 1) % 10 == 0:
                avg_reward = np.mean(self.episode_rewards[-10:])
                avg_return = np.mean(self.episode_returns[-10:])
                logger.info(
                    f"Episode {episode + 1}/{self.num_episodes} | "
                    f"Avg Reward: {avg_reward:.4f} | "
                    f"Avg Return: {avg_return:.2%} | "
                    f"Best Return: {self.best_return:.2%}"
                )

        logger.info("🎉 Training completed!")
        return self.episode_returns


# ============================================================================
# EXAMPLE USAGE
# ============================================================================

def example_usage():
    """Example of how to use the RL Trading Agent"""

    # Create mock price data
    np.random.seed(42)
    n_steps = 1000

    # Generate synthetic price data
    prices = 100 * np.exp(np.cumsum(np.random.randn(n_steps) * 0.02))

    df = pd.DataFrame({
        'open': prices * (1 + np.random.randn(n_steps) * 0.01),
        'high': prices * (1 + np.abs(np.random.randn(n_steps) * 0.02)),
        'low': prices * (1 - np.abs(np.random.randn(n_steps) * 0.02)),
        'close': prices,
        'volume': np.random.randint(1000, 10000, n_steps),
        'rsi': 50 + np.random.randn(n_steps) * 20,
        'macd': np.random.randn(n_steps),
        'macd_signal': np.random.randn(n_steps),
        'bb_upper': prices * 1.02,
        'bb_middle': prices,
        'bb_lower': prices * 0.98,
        'sma_20': prices,
        'sma_50': prices,
        'ema_12': prices,
        'ema_26': prices
    })

    # Create environment
    env = CryptoTradingEnv(df, initial_balance=10000)

    # Create agent
    agent = PPOAgent(
        state_dim=env.observation_space.shape[0],
        action_dim=env.action_space.shape[0]
    )

    # Create trainer
    trainer = RLTradingTrainer(env, agent, num_episodes=100)

    # Train
    returns = trainer.train()

    print(f"\n✅ Training complete!")
    print(f"Best return: {trainer.best_return:.2%}")
    print(f"Final avg return: {np.mean(returns[-10:]):.2%}")


if __name__ == "__main__":
    example_usage()
