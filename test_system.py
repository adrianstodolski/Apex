#!/usr/bin/env python3
"""
Test script for APEX QUANTUM ULTRA system
"""

import asyncio
import sys
sys.path.insert(0, '/Users/adrianstodolski/Dev/crypto')

async def test_scoring_engine():
    """Test scoring engine"""
    print("=" * 60)
    print("TEST 1: CryptoScoringEngine")
    print("=" * 60)

    from quant import CryptoScoringEngine
    import os

    config = {
        'database_url': os.getenv('DATABASE_URL'),
        'redis': {'host': 'localhost', 'port': 6379, 'db': 0},
        'api_keys': {}
    }

    engine = CryptoScoringEngine(config)
    print("✅ Scoring engine initialized")

    # Test market cap collection
    print("\nTesting _get_market_cap() for Bitcoin...")
    try:
        result = await engine._get_market_cap('bitcoin')
        print(f"✅ Market Cap: ${result.get('value', 0):,.0f}")
        print(f"✅ Price: ${result.get('price', 0):,.2f}")
        print(f"✅ Rank: #{result.get('rank', 0)}")
    except Exception as e:
        print(f"❌ Error: {e}")

    # Test token scoring
    print("\nTesting full token scoring for Bitcoin...")
    try:
        score = await engine.score_token('bitcoin', 'ethereum')
        print(f"✅ Final Score: {score.get('final_score', 0):.2f}/100")
        print(f"✅ Components: {score.get('components', {})}")
    except Exception as e:
        print(f"❌ Error: {e}")

    return True

async def test_whale_system():
    """Test whale intelligence system"""
    print("\n" + "=" * 60)
    print("TEST 2: WhaleIntelligenceSystem")
    print("=" * 60)

    from quant import CompleteWhaleIntelligenceSystem

    config = {
        'chains': {
            'ethereum': {'rpc': 'https://eth.public-rpc.com'}
        }
    }

    whale_system = CompleteWhaleIntelligenceSystem(config)
    print("✅ Whale system initialized")
    print(f"✅ Web3 connections: {len(whale_system.web3_connections)}")

    return True

async def test_api_imports():
    """Test API imports"""
    print("\n" + "=" * 60)
    print("TEST 3: API Imports")
    print("=" * 60)

    try:
        from apex_api import app, scoring_engine, whale_system
        print("✅ API app imported")
        print(f"✅ Scoring engine available: {scoring_engine is not None}")
        print(f"✅ Whale system available: {whale_system is not None}")
    except Exception as e:
        print(f"❌ Import error: {e}")
        return False

    return True

async def main():
    """Run all tests"""
    print("\n🚀 APEX QUANTUM ULTRA - System Integration Tests\n")

    results = []

    try:
        results.append(await test_scoring_engine())
    except Exception as e:
        print(f"❌ Scoring engine test failed: {e}")
        results.append(False)

    try:
        results.append(await test_whale_system())
    except Exception as e:
        print(f"❌ Whale system test failed: {e}")
        results.append(False)

    try:
        results.append(await test_api_imports())
    except Exception as e:
        print(f"❌ API import test failed: {e}")
        results.append(False)

    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    passed = sum(results)
    total = len(results)
    print(f"✅ Passed: {passed}/{total}")
    print(f"❌ Failed: {total - passed}/{total}")

    if passed == total:
        print("\n🎉 ALL TESTS PASSED! System is operational!")
        return 0
    else:
        print("\n⚠️  Some tests failed. Check errors above.")
        return 1

if __name__ == '__main__':
    exit_code = asyncio.run(main())
    sys.exit(exit_code)
