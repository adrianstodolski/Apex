#!/usr/bin/env python3
"""
APEX QUANTUM ULTRA - Basic Usage Examples
"""

import asyncio
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from quant import ApexQuantumUltra, Config


async def example_1_token_scoring():
    """
    Example 1: Score a cryptocurrency token
    """
    print("\n" + "="*60)
    print("Example 1: Token Scoring")
    print("="*60)
    
    app = ApexQuantumUltra()
    await app.initialize()
    
    # Score Wrapped Bitcoin (WBTC)
    token_address = "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599"
    
    print(f"\nScoring token: {token_address}")
    print("This may take a few moments...\n")
    
    try:
        result = await app.scoring_engine.score_token(token_address)
        
        print(f"Final Score: {result['final_score']}/100")
        print(f"Rating: {result['rating']}")
        print(f"Recommendation: {result['recommendation']}")
        
        print("\nComponent Scores:")
        for component, data in result['components'].items():
            print(f"  {component.capitalize()}: {data['score']}/100")
        
        print("\nKey Insights:")
        for insight in result['insights'][:5]:
            print(f"  • {insight}")
            
    except Exception as e:
        print(f"Error: {e}")
        print("Note: This example requires API keys configured in .env file")


async def example_2_whale_tracking():
    """
    Example 2: Track a whale wallet
    """
    print("\n" + "="*60)
    print("Example 2: Whale Tracking")
    print("="*60)
    
    app = ApexQuantumUltra()
    await app.initialize()
    
    # Example whale address (Vitalik Buterin's public address)
    whale_address = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"
    
    print(f"\nTracking whale: {whale_address}")
    print("Analyzing portfolio and activity...\n")
    
    try:
        whale_profile = await app.whale_system.identify_whale(
            whale_address,
            "ethereum"
        )
        
        print(f"Whale Type: {whale_profile['whale_type']}")
        print(f"Total Holdings: ${whale_profile['total_value_usd']:,.2f}")
        print(f"Number of Tokens: {whale_profile['token_count']}")
        print(f"Win Rate: {whale_profile['win_rate']}%")
        print(f"Average Hold Time: {whale_profile['avg_hold_time_days']} days")
        
        print("\nTop Holdings:")
        for holding in whale_profile['top_holdings'][:5]:
            print(f"  {holding['symbol']}: ${holding['value_usd']:,.2f}")
        
        print("\nRecent Transactions:")
        for tx in whale_profile['recent_transactions'][:3]:
            print(f"  {tx['type']}: {tx['token']} - ${tx['value_usd']:,.2f}")
            
    except Exception as e:
        print(f"Error: {e}")
        print("Note: This example requires blockchain RPC configured in .env file")


async def example_3_simple_backtest():
    """
    Example 3: Backtest a simple RSI strategy
    """
    print("\n" + "="*60)
    print("Example 3: Strategy Backtesting")
    print("="*60)
    
    app = ApexQuantumUltra()
    await app.initialize()
    
    # Define a simple RSI strategy
    strategy_config = {
        'name': 'RSI Mean Reversion',
        'type': 'technical',
        'entry_conditions': {
            'rsi_14': {'operator': '<', 'value': 30}
        },
        'exit_conditions': {
            'rsi_14': {'operator': '>', 'value': 70}
        },
        'position_size': 0.1,  # 10% of capital per trade
        'stop_loss': 0.05,     # 5% stop loss
        'take_profit': 0.15    # 15% take profit
    }
    
    print("\nStrategy Configuration:")
    print(f"  Name: {strategy_config['name']}")
    print(f"  Entry: RSI < 30 (oversold)")
    print(f"  Exit: RSI > 70 (overbought)")
    print(f"  Position Size: 10% of capital")
    print(f"  Stop Loss: 5%")
    print(f"  Take Profit: 15%")
    
    print("\nRunning backtest...")
    print("Period: 2024-01-01 to 2024-12-31")
    print("Initial Capital: $10,000")
    print("Symbols: BTC/USDT, ETH/USDT\n")
    
    try:
        results = await app.backtest_engine.backtest_strategy(
            strategy_config,
            start_date='2024-01-01',
            end_date='2024-12-31',
            initial_capital=10000,
            symbols=['BTC/USDT', 'ETH/USDT']
        )
        
        print("Backtest Results:")
        print(f"  Total Return: {results['total_return']:.2f}%")
        print(f"  Sharpe Ratio: {results['sharpe_ratio']:.2f}")
        print(f"  Max Drawdown: {results['max_drawdown']:.2f}%")
        print(f"  Win Rate: {results['win_rate']:.2f}%")
        print(f"  Total Trades: {results['total_trades']}")
        print(f"  Profitable Trades: {results['winning_trades']}")
        print(f"  Losing Trades: {results['losing_trades']}")
        print(f"  Average Win: ${results['avg_win']:.2f}")
        print(f"  Average Loss: ${results['avg_loss']:.2f}")
        print(f"  Profit Factor: {results['profit_factor']:.2f}")
        
    except Exception as e:
        print(f"Error: {e}")
        print("Note: This example requires historical price data")


async def example_4_portfolio_optimization():
    """
    Example 4: Optimize a cryptocurrency portfolio
    """
    print("\n" + "="*60)
    print("Example 4: Portfolio Optimization")
    print("="*60)
    
    app = ApexQuantumUltra()
    await app.initialize()
    
    # Define portfolio
    portfolio = {
        'BTC': 0.5,   # 50%
        'ETH': 0.3,   # 30%
        'SOL': 0.1,   # 10%
        'AVAX': 0.1   # 10%
    }
    
    print("\nCurrent Portfolio:")
    for symbol, weight in portfolio.items():
        print(f"  {symbol}: {weight*100}%")
    
    print("\nOptimizing for maximum Sharpe Ratio...")
    
    try:
        optimized = await app.portfolio_manager.optimizer.optimize_portfolio(
            portfolio,
            method='sharpe',
            constraints={
                'max_position': 0.4,  # Max 40% in single asset
                'min_position': 0.05  # Min 5% in single asset
            }
        )
        
        print("\nOptimized Portfolio:")
        for symbol, weight in optimized['weights'].items():
            print(f"  {symbol}: {weight*100:.1f}%")
        
        print(f"\nExpected Return: {optimized['expected_return']:.2f}%")
        print(f"Expected Volatility: {optimized['volatility']:.2f}%")
        print(f"Sharpe Ratio: {optimized['sharpe_ratio']:.2f}")
        
        print("\nRebalancing Needed:")
        for symbol in portfolio.keys():
            current = portfolio[symbol] * 100
            target = optimized['weights'][symbol] * 100
            diff = target - current
            if abs(diff) > 1:
                action = "Buy" if diff > 0 else "Sell"
                print(f"  {action} {abs(diff):.1f}% of {symbol}")
                
    except Exception as e:
        print(f"Error: {e}")
        print("Note: This example requires historical price data")


async def example_5_real_time_alerts():
    """
    Example 5: Set up real-time alerts
    """
    print("\n" + "="*60)
    print("Example 5: Real-Time Alerts")
    print("="*60)
    
    app = ApexQuantumUltra()
    await app.initialize()
    
    print("\nSetting up alerts...")
    
    try:
        # Price alert
        await app.alert_system.create_alert({
            'type': 'price',
            'symbol': 'BTC/USDT',
            'condition': 'above',
            'value': 50000,
            'notification_channels': ['telegram', 'email']
        })
        print("✓ Price alert created: BTC above $50,000")
        
        # Whale alert
        await app.alert_system.create_alert({
            'type': 'whale_transaction',
            'min_value_usd': 1000000,
            'tokens': ['WBTC', 'WETH'],
            'notification_channels': ['telegram']
        })
        print("✓ Whale alert created: Transactions > $1M")
        
        # Volatility alert
        await app.alert_system.create_alert({
            'type': 'volatility',
            'symbol': 'ETH/USDT',
            'threshold': 0.05,  # 5% move
            'timeframe': '1h',
            'notification_channels': ['telegram']
        })
        print("✓ Volatility alert created: ETH 5% move in 1h")
        
        print("\nAlerts are now active!")
        print("You will receive notifications when conditions are met.")
        
    except Exception as e:
        print(f"Error: {e}")
        print("Note: This example requires notification channels configured")


async def main():
    """
    Run all examples
    """
    print("""
    ╔═══════════════════════════════════════════════════════════════╗
    ║                                                               ║
    ║           APEX QUANTUM ULTRA - Usage Examples                ║
    ║                                                               ║
    ╚═══════════════════════════════════════════════════════════════╝
    """)
    
    print("\nSelect an example to run:")
    print("1. Token Scoring")
    print("2. Whale Tracking")
    print("3. Strategy Backtesting")
    print("4. Portfolio Optimization")
    print("5. Real-Time Alerts")
    print("6. Run all examples")
    print("0. Exit")
    
    choice = input("\nEnter your choice (0-6): ")
    
    examples = {
        '1': example_1_token_scoring,
        '2': example_2_whale_tracking,
        '3': example_3_simple_backtest,
        '4': example_4_portfolio_optimization,
        '5': example_5_real_time_alerts,
    }
    
    if choice == '0':
        print("\nGoodbye!")
        return
    elif choice == '6':
        for example_func in examples.values():
            await example_func()
            await asyncio.sleep(1)
    elif choice in examples:
        await examples[choice]()
    else:
        print("\nInvalid choice!")
    
    print("\n" + "="*60)
    print("Example completed!")
    print("="*60)


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n\nInterrupted by user")
    except Exception as e:
        print(f"\nError: {e}")
        print("\nNote: Make sure to:")
        print("1. Configure .env file with your API keys")
        print("2. Start PostgreSQL and Redis")
        print("3. Run: python main.py init-db")
