"""
Basic tests for APEX QUANTUM ULTRA
"""

import pytest
from unittest.mock import Mock, patch
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))


def test_imports():
    """Test that main modules can be imported"""
    try:
        from quant import (
            CryptoScoringEngine,
            TokenScreener,
            ApexQuantumUltra,
            Config
        )
        assert True
    except ImportError as e:
        pytest.fail(f"Failed to import modules: {e}")


def test_config_initialization():
    """Test Config class initialization"""
    from quant import Config
    
    config = Config()
    
    assert config.database_url is not None
    assert config.redis_url is not None
    assert hasattr(config, 'ethereum_rpc')
    assert hasattr(config, 'max_position_size_pct')


@pytest.mark.asyncio
async def test_scoring_engine_initialization():
    """Test CryptoScoringEngine initialization"""
    from quant import CryptoScoringEngine, Config
    
    config = Config()
    
    # Mock database and cache connections
    with patch.object(CryptoScoringEngine, '_connect_database', return_value=Mock()):
        with patch.object(CryptoScoringEngine, '_initialize_web3', return_value={}):
            with patch.object(CryptoScoringEngine, '_load_ml_models', return_value={}):
                with patch('redis.Redis', return_value=Mock()):
                    engine = CryptoScoringEngine(config.to_dict())
                    
                    assert engine.config is not None
                    assert engine.weights is not None
                    assert 'fundamental' in engine.weights
                    assert 'technical' in engine.weights
                    assert 'onchain' in engine.weights


def test_weight_initialization():
    """Test that scoring weights are properly initialized"""
    from quant import CryptoScoringEngine, Config
    
    config = Config()
    
    with patch.object(CryptoScoringEngine, '_connect_database', return_value=Mock()):
        with patch.object(CryptoScoringEngine, '_initialize_web3', return_value={}):
            with patch.object(CryptoScoringEngine, '_load_ml_models', return_value={}):
                with patch('redis.Redis', return_value=Mock()):
                    engine = CryptoScoringEngine(config.to_dict())
                    
                    # Check fundamental weights
                    fundamental_weights = engine.weights['fundamental']
                    assert 'market_cap' in fundamental_weights
                    assert 'liquidity_score' in fundamental_weights
                    
                    # Check technical weights
                    technical_weights = engine.weights['technical']
                    assert 'trend_strength' in technical_weights
                    assert 'momentum_score' in technical_weights
                    
                    # Check weights sum to 1.0 (approximately)
                    for category, weights in engine.weights.items():
                        total = sum(weights.values())
                        assert 0.99 <= total <= 1.01, f"{category} weights sum to {total}"


@pytest.mark.asyncio
async def test_apex_quantum_initialization():
    """Test ApexQuantumUltra main class initialization"""
    from quant import ApexQuantumUltra
    
    # Mock all dependencies
    with patch('quant.CryptoScoringEngine'):
        with patch('quant.WhaleIntelligenceSystem'):
            with patch('quant.MEVDetector'):
                with patch('quant.PortfolioManager'):
                    with patch('quant.BacktestingEngine'):
                        with patch('quant.AlertSystem'):
                            with patch('quant.TradingExecutionEngine'):
                                with patch('quant.DataCollector'):
                                    app = ApexQuantumUltra()
                                    
                                    assert app.config is not None
                                    assert hasattr(app, 'scoring_engine')
                                    assert hasattr(app, 'whale_system')
                                    assert hasattr(app, 'backtest_engine')


def test_config_to_dict():
    """Test Config.to_dict() method"""
    from quant import Config
    
    config = Config()
    config_dict = config.to_dict()
    
    assert isinstance(config_dict, dict)
    assert 'database' in config_dict
    assert 'chains' in config_dict
    assert 'exchanges' in config_dict
    assert 'ml' in config_dict
    assert 'risk' in config_dict
    assert 'trading' in config_dict
    
    # Check nested structure
    assert 'url' in config_dict['database']
    assert 'ethereum' in config_dict['chains']
    assert 'binance' in config_dict['exchanges']


@pytest.mark.unit
def test_scoring_calculation_bounds():
    """Test that scoring calculations stay within bounds"""
    from quant import CryptoScoringEngine, Config
    
    config = Config()
    
    with patch.object(CryptoScoringEngine, '_connect_database', return_value=Mock()):
        with patch.object(CryptoScoringEngine, '_initialize_web3', return_value={}):
            with patch.object(CryptoScoringEngine, '_load_ml_models', return_value={}):
                with patch('redis.Redis', return_value=Mock()):
                    engine = CryptoScoringEngine(config.to_dict())
                    
                    # Test fundamental score calculation
                    test_metrics = {
                        'market_cap': 1000000000,
                        'fdv_to_mcap_ratio': 1.5,
                        'total_liquidity_usd': 5000000,
                        'volume_to_mcap_ratio': 0.3,
                        'top_10_holders_percentage': 30,
                        'tier1_exchanges': 2,
                        'exchange_count': 5,
                        'team_doxxed': True,
                        'team_experience_score': 80,
                        'audit_count': 2,
                        'audit_issues_critical': 0,
                        'github_commits_30d': 100,
                        'github_contributors': 10,
                        'tier1_partnerships': 2,
                        'partnership_count': 5,
                        'use_case_clarity': 80,
                        'real_world_adoption': 70,
                        'inflation_rate': 3,
                        'burn_mechanism': True,
                        'staking_percentage': 60
                    }
                    
                    score = engine._calculate_fundamental_score(test_metrics)
                    
                    assert 0 <= score <= 100, f"Score {score} is out of bounds"


@pytest.mark.unit
def test_risk_score_calculation():
    """Test risk score calculation"""
    from quant import CryptoScoringEngine, Config
    
    config = Config()
    
    with patch.object(CryptoScoringEngine, '_connect_database', return_value=Mock()):
        with patch.object(CryptoScoringEngine, '_initialize_web3', return_value={}):
            with patch.object(CryptoScoringEngine, '_load_ml_models', return_value={}):
                with patch('redis.Redis', return_value=Mock()):
                    engine = CryptoScoringEngine(config.to_dict())
                    
                    # Test with low risk metrics
                    low_risk_metrics = {
                        'volatility_30d': 30,
                        'volatility_percentile': 40,
                        'liquidity_score': 80,
                        'contract_verified': True,
                        'ownership_renounced': True,
                        'liquidity_locked': True,
                        'rug_pull_probability': 5,
                        'owner_concentration': 20,
                        'centralization_score': 30
                    }
                    
                    low_risk_score = engine._calculate_risk_score(low_risk_metrics)
                    
                    # Test with high risk metrics
                    high_risk_metrics = {
                        'volatility_30d': 200,
                        'volatility_percentile': 95,
                        'liquidity_score': 20,
                        'contract_verified': False,
                        'ownership_renounced': False,
                        'liquidity_locked': False,
                        'rug_pull_probability': 80,
                        'owner_concentration': 90,
                        'centralization_score': 85
                    }
                    
                    high_risk_score = engine._calculate_risk_score(high_risk_metrics)
                    
                    # High risk should have higher score (risk is 0-100 where 100 is highest risk)
                    assert high_risk_score > low_risk_score
                    assert 0 <= low_risk_score <= 100
                    assert 0 <= high_risk_score <= 100


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
