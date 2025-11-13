"""
APEX QUANTUM ULTRA - MEV DETECTION & FLASH LOAN ARBITRAGE
==========================================================
Complete MEV (Maximal Extractable Value) detection and exploitation system

Features:
1. Mempool monitoring and transaction analysis
2. MEV opportunity detection (sandwich, arbitrage, liquidation)
3. Flash loan arbitrage execution
4. Frontrunning/backrunning detection
5. Gas price optimization
6. Flashbots integration
7. Multi-DEX arbitrage
8. Liquidation hunting

MEV Types:
- Sandwich Attacks (front-run + back-run)
- DEX Arbitrage (price differences)
- Liquidations (Aave, Compound, MakerDAO)
- Flash Loan Arbitrage
- NFT Sniping
- Token Launch Sniping
"""

import asyncio
import aiohttp
from typing import Dict, List, Optional, Any, Tuple
from datetime import datetime, timedelta
from decimal import Decimal
from dataclasses import dataclass, field
from web3 import Web3
from eth_account import Account
import logging
import json
from collections import deque
import numpy as np

logger = logging.getLogger(__name__)


# ============================================================================
# DATA MODELS
# ============================================================================

@dataclass
class MEVOpportunity:
    """MEV opportunity detected in mempool"""
    opportunity_id: str
    opportunity_type: str  # sandwich, arbitrage, liquidation, flash_loan
    estimated_profit_usd: float
    estimated_gas_cost: float
    net_profit_usd: float
    risk_score: float  # 0-100

    # Transaction details
    target_tx_hash: Optional[str] = None
    target_token: Optional[str] = None
    target_amount: float = 0

    # Execution details
    dex_path: List[str] = field(default_factory=list)
    optimal_gas_price: int = 0
    execution_deadline: datetime = field(default_factory=datetime.now)

    # Status
    detected_at: datetime = field(default_factory=datetime.now)
    executed: bool = False
    actual_profit: Optional[float] = None

    # Metadata
    metadata: Dict[str, Any] = field(default_factory=dict)


@dataclass
class SandwichOpportunity(MEVOpportunity):
    """Sandwich attack opportunity"""
    victim_tx_hash: str = ""
    victim_address: str = ""
    token_in: str = ""
    token_out: str = ""
    victim_amount_in: float = 0

    # Attack parameters
    frontrun_amount: float = 0
    backrun_amount: float = 0
    expected_price_impact: float = 0
    slippage_tolerance: float = 0


@dataclass
class ArbitrageOpportunity(MEVOpportunity):
    """DEX arbitrage opportunity"""
    token_address: str = ""
    token_symbol: str = ""

    # Price differences
    dex_a: str = ""
    dex_b: str = ""
    price_a: float = 0
    price_b: float = 0
    price_difference_pct: float = 0

    # Execution
    buy_dex: str = ""
    sell_dex: str = ""
    optimal_amount: float = 0


@dataclass
class LiquidationOpportunity(MEVOpportunity):
    """Liquidation opportunity on lending protocols"""
    protocol: str = ""  # aave, compound, maker
    borrower_address: str = ""
    collateral_token: str = ""
    collateral_amount: float = 0
    debt_token: str = ""
    debt_amount: float = 0
    health_factor: float = 0
    liquidation_bonus_pct: float = 0


@dataclass
class FlashLoanArbitrage(MEVOpportunity):
    """Flash loan arbitrage opportunity"""
    loan_protocol: str = ""  # aave, dydx, balancer
    loan_token: str = ""
    loan_amount: float = 0
    loan_fee: float = 0

    # Arbitrage path
    arbitrage_steps: List[Dict] = field(default_factory=list)
    total_hops: int = 0


# ============================================================================
# MEV DETECTION ENGINE
# ============================================================================

class MEVDetectionEngine:
    """
    Complete MEV detection and exploitation system
    """

    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.web3 = self._initialize_web3()
        self.opportunities: deque = deque(maxlen=1000)
        self.executed_mev: List[Dict] = []

        # DEX contracts
        self.dex_routers = {
            'uniswap_v2': '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
            'uniswap_v3': '0xE592427A0AEce92De3Edee1F18E0157C05861564',
            'sushiswap': '0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F',
            'pancakeswap': '0x10ED43C718714eb63d5aA57B78B54704E256024E'
        }

        # Lending protocol contracts
        self.lending_protocols = {
            'aave_v3': '0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2',
            'compound_v3': '0xc3d688B66703497DAA19211EEdff47f25384cdc3',
            'maker': '0x9759A6Ac90977b93B58547b4A71c78317f391A28'
        }

        # Flash loan providers
        self.flash_loan_providers = {
            'aave': '0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2',
            'dydx': '0x1E0447b19BB6EcFdAe1e4AE1694b0C3659614e4e',
            'balancer': '0xBA12222222228d8Ba445958a75a0704d566BF2C8'
        }

        # Monitoring
        self.mempool_txs: deque = deque(maxlen=10000)
        self.is_monitoring = False

        logger.info("🔍 MEV Detection Engine initialized")

    def _initialize_web3(self) -> Web3:
        """Initialize Web3 connection"""
        rpc_url = self.config.get('ethereum_rpc')
        if not rpc_url:
            rpc_url = 'https://eth-mainnet.g.alchemy.com/v2/demo'

        web3 = Web3(Web3.HTTPProvider(rpc_url))
        logger.info(f"✅ Connected to Ethereum: {web3.is_connected()}")
        return web3

    # ========================================================================
    # MEMPOOL MONITORING
    # ========================================================================

    async def start_mempool_monitoring(self):
        """Start monitoring mempool for MEV opportunities"""
        self.is_monitoring = True
        logger.info("👀 Starting mempool monitoring...")

        # In production, use WebSocket subscription to pending transactions
        # For now, simulate with periodic checks
        while self.is_monitoring:
            try:
                await self._check_mempool()
                await asyncio.sleep(1)  # Check every second
            except Exception as e:
                logger.error(f"Error in mempool monitoring: {e}")
                await asyncio.sleep(5)

    async def _check_mempool(self):
        """Check mempool for pending transactions"""
        # In production:
        # - Subscribe to web3.eth.filter('pending')
        # - Analyze each pending transaction
        # - Detect MEV opportunities

        # For now, simulate detection
        pass

    def stop_mempool_monitoring(self):
        """Stop mempool monitoring"""
        self.is_monitoring = False
        logger.info("🛑 Stopped mempool monitoring")

    # ========================================================================
    # SANDWICH ATTACK DETECTION
    # ========================================================================

    async def detect_sandwich_opportunities(
        self,
        pending_tx: Dict
    ) -> Optional[SandwichOpportunity]:
        """
        Detect sandwich attack opportunities from pending transactions

        Sandwich attack:
        1. Detect large swap in mempool (victim transaction)
        2. Frontrun: Buy before victim → price increases
        3. Victim's transaction executes at worse price
        4. Backrun: Sell after victim → profit from price impact
        """
        try:
            # Parse transaction
            if not self._is_swap_transaction(pending_tx):
                return None

            # Extract swap details
            token_in, token_out, amount_in = self._parse_swap_tx(pending_tx)

            # Calculate expected price impact
            price_impact = await self._calculate_price_impact(
                token_in, token_out, amount_in
            )

            # Only profitable if price impact > 1%
            if price_impact < 1.0:
                return None

            # Calculate sandwich parameters
            frontrun_amount = amount_in * 0.5  # Buy 50% of victim's amount
            estimated_profit = self._calculate_sandwich_profit(
                token_in, token_out, amount_in, frontrun_amount, price_impact
            )

            gas_cost = await self._estimate_gas_cost(2)  # 2 transactions
            net_profit = estimated_profit - gas_cost

            if net_profit <= 0:
                return None

            opportunity = SandwichOpportunity(
                opportunity_id=f"sandwich_{datetime.now().timestamp()}",
                opportunity_type="sandwich",
                estimated_profit_usd=estimated_profit,
                estimated_gas_cost=gas_cost,
                net_profit_usd=net_profit,
                risk_score=self._calculate_risk_score("sandwich"),
                victim_tx_hash=pending_tx['hash'],
                victim_address=pending_tx['from'],
                token_in=token_in,
                token_out=token_out,
                victim_amount_in=amount_in,
                frontrun_amount=frontrun_amount,
                backrun_amount=frontrun_amount,  # Sell same amount
                expected_price_impact=price_impact
            )

            self.opportunities.append(opportunity)
            logger.info(f"🥪 Sandwich opportunity: ${net_profit:.2f} profit")

            return opportunity

        except Exception as e:
            logger.error(f"Error detecting sandwich: {e}")
            return None

    def _is_swap_transaction(self, tx: Dict) -> bool:
        """Check if transaction is a DEX swap"""
        # Check if recipient is a known DEX router
        to_address = tx.get('to', '').lower()
        return to_address in [addr.lower() for addr in self.dex_routers.values()]

    def _parse_swap_tx(self, tx: Dict) -> Tuple[str, str, float]:
        """Parse swap transaction to extract tokens and amounts"""
        # In production: decode transaction input data
        # For now, return mock data
        return (
            "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",  # WETH
            "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",  # USDC
            1.0  # 1 ETH
        )

    async def _calculate_price_impact(
        self,
        token_in: str,
        token_out: str,
        amount: float
    ) -> float:
        """Calculate price impact of a swap"""
        # In production: calculate using AMM formula (x * y = k)
        # For large swaps, price impact can be significant

        # Mock calculation
        if amount > 10:
            return 5.0  # 5% price impact for large swaps
        elif amount > 1:
            return 2.0  # 2% for medium swaps
        return 0.5  # 0.5% for small swaps

    def _calculate_sandwich_profit(
        self,
        token_in: str,
        token_out: str,
        victim_amount: float,
        frontrun_amount: float,
        price_impact: float
    ) -> float:
        """Calculate estimated profit from sandwich attack"""
        # Simplified calculation:
        # Profit = frontrun_amount * (price_impact / 100)
        return frontrun_amount * (price_impact / 100) * 3000  # Assume ETH = $3000

    # ========================================================================
    # DEX ARBITRAGE DETECTION
    # ========================================================================

    async def detect_arbitrage_opportunities(
        self,
        token_address: str
    ) -> List[ArbitrageOpportunity]:
        """
        Detect arbitrage opportunities across DEXes

        Arbitrage:
        1. Find same token on different DEXes
        2. Buy on DEX A (lower price)
        3. Sell on DEX B (higher price)
        4. Profit = price difference - gas costs
        """
        opportunities = []

        try:
            # Get token price on all DEXes
            prices = await self._get_token_prices_multi_dex(token_address)

            # Find price differences
            for dex_a, price_a in prices.items():
                for dex_b, price_b in prices.items():
                    if dex_a == dex_b:
                        continue

                    # Calculate price difference
                    price_diff_pct = abs((price_b - price_a) / price_a) * 100

                    # Only profitable if difference > 0.5% (to cover gas + fees)
                    if price_diff_pct < 0.5:
                        continue

                    # Determine buy/sell DEX
                    buy_dex = dex_a if price_a < price_b else dex_b
                    sell_dex = dex_b if price_a < price_b else dex_a
                    buy_price = min(price_a, price_b)
                    sell_price = max(price_a, price_b)

                    # Calculate optimal amount and profit
                    optimal_amount = 10  # Start with 10 ETH worth
                    estimated_profit = optimal_amount * (sell_price - buy_price)
                    gas_cost = await self._estimate_gas_cost(2)
                    net_profit = estimated_profit - gas_cost

                    if net_profit <= 0:
                        continue

                    opportunity = ArbitrageOpportunity(
                        opportunity_id=f"arb_{datetime.now().timestamp()}",
                        opportunity_type="arbitrage",
                        estimated_profit_usd=estimated_profit,
                        estimated_gas_cost=gas_cost,
                        net_profit_usd=net_profit,
                        risk_score=self._calculate_risk_score("arbitrage"),
                        token_address=token_address,
                        dex_a=dex_a,
                        dex_b=dex_b,
                        price_a=price_a,
                        price_b=price_b,
                        price_difference_pct=price_diff_pct,
                        buy_dex=buy_dex,
                        sell_dex=sell_dex,
                        optimal_amount=optimal_amount
                    )

                    opportunities.append(opportunity)
                    logger.info(f"💱 Arbitrage: {price_diff_pct:.2f}% difference, ${net_profit:.2f} profit")

            return opportunities

        except Exception as e:
            logger.error(f"Error detecting arbitrage: {e}")
            return []

    async def _get_token_prices_multi_dex(
        self,
        token_address: str
    ) -> Dict[str, float]:
        """Get token price on multiple DEXes"""
        prices = {}

        for dex_name, router_address in self.dex_routers.items():
            try:
                price = await self._get_token_price_on_dex(token_address, router_address)
                prices[dex_name] = price
            except Exception as e:
                logger.warning(f"Failed to get price on {dex_name}: {e}")

        return prices

    async def _get_token_price_on_dex(
        self,
        token_address: str,
        router_address: str
    ) -> float:
        """Get token price on specific DEX"""
        # In production: call getAmountsOut on router contract
        # For now, return mock prices with small variations
        import random
        base_price = 3000.0  # Base price
        variation = random.uniform(-0.02, 0.02)  # ±2% variation
        return base_price * (1 + variation)

    # ========================================================================
    # LIQUIDATION DETECTION
    # ========================================================================

    async def detect_liquidation_opportunities(
        self,
        protocol: str = "aave"
    ) -> List[LiquidationOpportunity]:
        """
        Detect liquidation opportunities on lending protocols

        Liquidation:
        1. Find unhealthy positions (health factor < 1.0)
        2. Liquidate borrower's collateral
        3. Receive liquidation bonus (5-15%)
        4. Profit = liquidation bonus - gas costs
        """
        opportunities = []

        try:
            # Get all borrowers on protocol
            borrowers = await self._get_protocol_borrowers(protocol)

            for borrower in borrowers:
                health_factor = await self._get_health_factor(protocol, borrower['address'])

                # Liquidatable if health factor < 1.0
                if health_factor >= 1.0:
                    continue

                # Get borrower's position
                collateral_token = borrower['collateral_token']
                collateral_amount = borrower['collateral_amount']
                debt_token = borrower['debt_token']
                debt_amount = borrower['debt_amount']

                # Calculate liquidation profit
                liquidation_bonus = 0.05  # 5% bonus
                collateral_value = collateral_amount * 3000  # Assume ETH collateral
                liquidation_amount = debt_amount * 0.5  # Can liquidate up to 50%
                bonus_usd = liquidation_amount * liquidation_bonus

                gas_cost = await self._estimate_gas_cost(1)
                net_profit = bonus_usd - gas_cost

                if net_profit <= 0:
                    continue

                opportunity = LiquidationOpportunity(
                    opportunity_id=f"liq_{datetime.now().timestamp()}",
                    opportunity_type="liquidation",
                    estimated_profit_usd=bonus_usd,
                    estimated_gas_cost=gas_cost,
                    net_profit_usd=net_profit,
                    risk_score=self._calculate_risk_score("liquidation"),
                    protocol=protocol,
                    borrower_address=borrower['address'],
                    collateral_token=collateral_token,
                    collateral_amount=collateral_amount,
                    debt_token=debt_token,
                    debt_amount=debt_amount,
                    health_factor=health_factor,
                    liquidation_bonus_pct=liquidation_bonus * 100
                )

                opportunities.append(opportunity)
                logger.info(f"⚡ Liquidation: HF={health_factor:.2f}, ${net_profit:.2f} profit")

            return opportunities

        except Exception as e:
            logger.error(f"Error detecting liquidations: {e}")
            return []

    async def _get_protocol_borrowers(self, protocol: str) -> List[Dict]:
        """Get all borrowers on a lending protocol"""
        # In production: query subgraph or contract events
        # For now, return mock data
        return [
            {
                'address': '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
                'collateral_token': 'WETH',
                'collateral_amount': 10.0,
                'debt_token': 'USDC',
                'debt_amount': 25000.0
            }
        ]

    async def _get_health_factor(self, protocol: str, address: str) -> float:
        """Get health factor for a borrower"""
        # In production: call protocol contract
        # Health factor = (collateral * liquidation threshold) / debt
        # HF < 1.0 = liquidatable

        import random
        return random.uniform(0.8, 1.2)  # Random for demo

    # ========================================================================
    # FLASH LOAN ARBITRAGE
    # ========================================================================

    async def detect_flash_loan_opportunities(
        self,
        token_address: str
    ) -> List[FlashLoanArbitrage]:
        """
        Detect flash loan arbitrage opportunities

        Flash Loan Arbitrage:
        1. Take flash loan (millions in capital, no collateral)
        2. Execute arbitrage trades
        3. Repay loan + fee (0.09% on Aave)
        4. Keep profit
        """
        opportunities = []

        try:
            # Detect multi-hop arbitrage opportunities
            arb_paths = await self._find_arbitrage_paths(token_address)

            for path in arb_paths:
                # Calculate loan amount needed
                loan_amount = path['optimal_amount']
                loan_fee = loan_amount * 0.0009  # 0.09% Aave fee

                # Calculate expected profit from arbitrage path
                profit = path['expected_profit']
                gas_cost = await self._estimate_gas_cost(len(path['steps']) + 2)  # +2 for loan
                net_profit = profit - loan_fee - gas_cost

                if net_profit <= 0:
                    continue

                opportunity = FlashLoanArbitrage(
                    opportunity_id=f"flash_{datetime.now().timestamp()}",
                    opportunity_type="flash_loan",
                    estimated_profit_usd=profit,
                    estimated_gas_cost=gas_cost,
                    net_profit_usd=net_profit,
                    risk_score=self._calculate_risk_score("flash_loan"),
                    loan_protocol="aave",
                    loan_token=token_address,
                    loan_amount=loan_amount,
                    loan_fee=loan_fee,
                    arbitrage_steps=path['steps'],
                    total_hops=len(path['steps'])
                )

                opportunities.append(opportunity)
                logger.info(f"⚡ Flash loan: {len(path['steps'])} hops, ${net_profit:.2f} profit")

            return opportunities

        except Exception as e:
            logger.error(f"Error detecting flash loans: {e}")
            return []

    async def _find_arbitrage_paths(self, token_address: str) -> List[Dict]:
        """Find profitable multi-hop arbitrage paths"""
        # In production: use graph algorithms to find circular arbitrage
        # Example: WETH → USDC → DAI → WETH (profit if net positive)

        # Mock path
        return [
            {
                'optimal_amount': 100000,  # $100k flash loan
                'expected_profit': 2000,  # $2k profit
                'steps': [
                    {'dex': 'uniswap_v2', 'token_in': 'WETH', 'token_out': 'USDC'},
                    {'dex': 'sushiswap', 'token_in': 'USDC', 'token_out': 'DAI'},
                    {'dex': 'uniswap_v3', 'token_in': 'DAI', 'token_out': 'WETH'}
                ]
            }
        ]

    # ========================================================================
    # GAS OPTIMIZATION
    # ========================================================================

    async def _estimate_gas_cost(self, num_transactions: int = 1) -> float:
        """Estimate gas cost in USD"""
        try:
            # Get current gas price
            gas_price = self.web3.eth.gas_price  # in wei
            gas_price_gwei = self.web3.from_wei(gas_price, 'gwei')

            # Estimate gas units needed
            gas_units = 150000 * num_transactions  # ~150k gas per transaction

            # Calculate cost in ETH
            gas_cost_eth = self.web3.from_wei(gas_price * gas_units, 'ether')

            # Convert to USD (assume ETH = $3000)
            gas_cost_usd = float(gas_cost_eth) * 3000

            return gas_cost_usd

        except Exception as e:
            logger.error(f"Error estimating gas: {e}")
            return 50.0  # Default $50

    async def optimize_gas_price(
        self,
        urgency: str = "medium"
    ) -> int:
        """
        Optimize gas price based on urgency

        urgency:
        - low: base fee + 1 gwei (5-10 min)
        - medium: base fee + 2 gwei (1-3 min)
        - high: base fee + 5 gwei (30-60 sec)
        - urgent: base fee + 10 gwei (next block)
        """
        try:
            base_fee = self.web3.eth.gas_price

            priority_fees = {
                'low': self.web3.to_wei(1, 'gwei'),
                'medium': self.web3.to_wei(2, 'gwei'),
                'high': self.web3.to_wei(5, 'gwei'),
                'urgent': self.web3.to_wei(10, 'gwei')
            }

            optimal_gas = base_fee + priority_fees.get(urgency, priority_fees['medium'])

            return int(optimal_gas)

        except Exception as e:
            logger.error(f"Error optimizing gas: {e}")
            return int(self.web3.to_wei(50, 'gwei'))

    # ========================================================================
    # RISK ASSESSMENT
    # ========================================================================

    def _calculate_risk_score(self, opportunity_type: str) -> float:
        """Calculate risk score for MEV opportunity (0-100)"""
        risk_scores = {
            'sandwich': 30,  # Medium-low risk
            'arbitrage': 20,  # Low risk
            'liquidation': 40,  # Medium risk (price volatility)
            'flash_loan': 50  # Medium-high risk (complex execution)
        }
        return risk_scores.get(opportunity_type, 50)

    # ========================================================================
    # EXECUTION
    # ========================================================================

    async def execute_mev_opportunity(
        self,
        opportunity: MEVOpportunity
    ) -> Dict[str, Any]:
        """
        Execute MEV opportunity

        IMPORTANT: This is educational code. Real MEV execution requires:
        1. Private mempool submission (Flashbots, Eden, etc.)
        2. Smart contract deployment
        3. Sophisticated risk management
        4. Legal compliance
        """
        logger.warning("⚠️  MEV execution is for educational purposes only")

        result = {
            'opportunity_id': opportunity.opportunity_id,
            'type': opportunity.opportunity_type,
            'executed': False,
            'profit': 0,
            'error': None
        }

        try:
            if opportunity.opportunity_type == 'sandwich':
                result = await self._execute_sandwich(opportunity)
            elif opportunity.opportunity_type == 'arbitrage':
                result = await self._execute_arbitrage(opportunity)
            elif opportunity.opportunity_type == 'liquidation':
                result = await self._execute_liquidation(opportunity)
            elif opportunity.opportunity_type == 'flash_loan':
                result = await self._execute_flash_loan(opportunity)

            if result['executed']:
                self.executed_mev.append(result)
                logger.info(f"✅ MEV executed: ${result['profit']:.2f} profit")

            return result

        except Exception as e:
            logger.error(f"Error executing MEV: {e}")
            result['error'] = str(e)
            return result

    async def _execute_sandwich(self, opp: SandwichOpportunity) -> Dict:
        """Execute sandwich attack"""
        # In production: submit via Flashbots to avoid detection
        logger.info(f"🥪 Executing sandwich: frontrun → victim → backrun")
        return {'executed': False, 'profit': 0, 'error': 'Demo mode'}

    async def _execute_arbitrage(self, opp: ArbitrageOpportunity) -> Dict:
        """Execute DEX arbitrage"""
        logger.info(f"💱 Executing arbitrage: {opp.buy_dex} → {opp.sell_dex}")
        return {'executed': False, 'profit': 0, 'error': 'Demo mode'}

    async def _execute_liquidation(self, opp: LiquidationOpportunity) -> Dict:
        """Execute liquidation"""
        logger.info(f"⚡ Executing liquidation on {opp.protocol}")
        return {'executed': False, 'profit': 0, 'error': 'Demo mode'}

    async def _execute_flash_loan(self, opp: FlashLoanArbitrage) -> Dict:
        """Execute flash loan arbitrage"""
        logger.info(f"⚡ Executing flash loan: {opp.total_hops} hops")
        return {'executed': False, 'profit': 0, 'error': 'Demo mode'}

    # ========================================================================
    # STATISTICS
    # ========================================================================

    def get_statistics(self) -> Dict[str, Any]:
        """Get MEV detection statistics"""
        total_opportunities = len(self.opportunities)

        by_type = {}
        total_potential_profit = 0

        for opp in self.opportunities:
            by_type[opp.opportunity_type] = by_type.get(opp.opportunity_type, 0) + 1
            total_potential_profit += opp.net_profit_usd

        return {
            'total_opportunities_detected': total_opportunities,
            'by_type': by_type,
            'total_potential_profit_usd': total_potential_profit,
            'opportunities_executed': len(self.executed_mev),
            'is_monitoring': self.is_monitoring
        }


# ============================================================================
# EXAMPLE USAGE
# ============================================================================

async def example_usage():
    """Example of how to use the MEV Detection Engine"""

    config = {
        'ethereum_rpc': 'https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY'
    }

    mev_engine = MEVDetectionEngine(config)

    # Detect arbitrage opportunities
    print("🔍 Detecting arbitrage opportunities...")
    usdc_address = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"
    arb_opps = await mev_engine.detect_arbitrage_opportunities(usdc_address)

    print(f"Found {len(arb_opps)} arbitrage opportunities")
    for opp in arb_opps[:3]:
        print(f"  💱 {opp.buy_dex} → {opp.sell_dex}: ${opp.net_profit_usd:.2f} profit")

    # Detect liquidation opportunities
    print("\n⚡ Detecting liquidation opportunities...")
    liq_opps = await mev_engine.detect_liquidation_opportunities("aave")

    print(f"Found {len(liq_opps)} liquidation opportunities")
    for opp in liq_opps[:3]:
        print(f"  ⚡ HF={opp.health_factor:.2f}: ${opp.net_profit_usd:.2f} profit")

    # Detect flash loan opportunities
    print("\n💰 Detecting flash loan opportunities...")
    flash_opps = await mev_engine.detect_flash_loan_opportunities(usdc_address)

    print(f"Found {len(flash_opps)} flash loan opportunities")
    for opp in flash_opps[:3]:
        print(f"  ⚡ {opp.total_hops} hops: ${opp.net_profit_usd:.2f} profit")

    # Get statistics
    stats = mev_engine.get_statistics()
    print(f"\n📊 Statistics:")
    print(f"  Total opportunities: {stats['total_opportunities_detected']}")
    print(f"  Potential profit: ${stats['total_potential_profit_usd']:.2f}")


if __name__ == "__main__":
    asyncio.run(example_usage())
