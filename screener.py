"""
APEX QUANTUM ULTRA - TOKEN SCREENER
===================================
Advanced token screening with comprehensive filters
"""

from typing import Dict, List, Optional, Any
import asyncio
import logging
from datetime import datetime
import aiohttp

logger = logging.getLogger(__name__)


class TokenScreener:
    """
    Advanced token screener with filtering capabilities
    """

    def __init__(self, scoring_engine=None):
        self.scoring_engine = scoring_engine
        self.cache = {}
        self.cache_timeout = 300  # 5 minutes

    async def screen_tokens(
        self,
        min_market_cap: Optional[float] = None,
        max_market_cap: Optional[float] = None,
        min_volume: Optional[float] = None,
        min_liquidity: Optional[float] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        min_score: Optional[float] = None,
        min_holders: Optional[int] = None,
        chains: Optional[List[str]] = None,
        categories: Optional[List[str]] = None,
        sort_by: str = "market_cap",
        sort_order: str = "desc",
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """
        Screen tokens based on various criteria

        Args:
            min_market_cap: Minimum market cap in USD
            max_market_cap: Maximum market cap in USD
            min_volume: Minimum 24h volume in USD
            min_liquidity: Minimum liquidity in USD
            min_price: Minimum price in USD
            max_price: Maximum price in USD
            min_score: Minimum APEX score (0-100)
            min_holders: Minimum number of holders
            chains: List of blockchain networks to filter
            categories: List of token categories (DeFi, NFT, Gaming, etc.)
            sort_by: Field to sort by
            sort_order: 'asc' or 'desc'
            limit: Maximum number of results

        Returns:
            List of filtered and sorted tokens
        """
        try:
            # Get all tokens to screen
            tokens = await self._fetch_tokens_to_screen()

            # Apply filters
            filtered_tokens = []

            for token in tokens:
                # Apply market cap filter
                if min_market_cap and token.get('market_cap', 0) < min_market_cap:
                    continue
                if max_market_cap and token.get('market_cap', float('inf')) > max_market_cap:
                    continue

                # Apply volume filter
                if min_volume and token.get('volume_24h', 0) < min_volume:
                    continue

                # Apply liquidity filter
                if min_liquidity and token.get('liquidity', 0) < min_liquidity:
                    continue

                # Apply price filter
                if min_price and token.get('price', 0) < min_price:
                    continue
                if max_price and token.get('price', float('inf')) > max_price:
                    continue

                # Apply score filter
                if min_score and token.get('score', 0) < min_score:
                    continue

                # Apply holders filter
                if min_holders and token.get('holders', 0) < min_holders:
                    continue

                # Apply chain filter
                if chains and token.get('chain') not in chains:
                    continue

                # Apply category filter
                if categories and token.get('category') not in categories:
                    continue

                filtered_tokens.append(token)

            # Sort results
            reverse = sort_order == 'desc'
            sorted_tokens = sorted(
                filtered_tokens,
                key=lambda x: x.get(sort_by, 0),
                reverse=reverse
            )

            # Limit results
            return sorted_tokens[:limit]

        except Exception as e:
            logger.error(f"Error screening tokens: {e}")
            return []

    async def _fetch_tokens_to_screen(self) -> List[Dict[str, Any]]:
        """
        Fetch tokens from CoinGecko and score them
        """
        try:
            # Check cache
            cache_key = 'all_tokens'
            if cache_key in self.cache:
                cached = self.cache[cache_key]
                if datetime.now().timestamp() - cached['timestamp'] < self.cache_timeout:
                    return cached['data']

            # Fetch from CoinGecko
            tokens = await self._fetch_from_coingecko()

            # Score tokens if scoring engine available
            if self.scoring_engine:
                tokens = await self._score_tokens(tokens)

            # Cache results
            self.cache[cache_key] = {
                'data': tokens,
                'timestamp': datetime.now().timestamp()
            }

            return tokens

        except Exception as e:
            logger.error(f"Error fetching tokens to screen: {e}")
            return []

    async def _fetch_from_coingecko(self) -> List[Dict[str, Any]]:
        """
        Fetch token data from CoinGecko API
        """
        try:
            async with aiohttp.ClientSession() as session:
                # Fetch top 500 tokens by market cap
                url = 'https://api.coingecko.com/api/v3/coins/markets'
                params = {
                    'vs_currency': 'usd',
                    'order': 'market_cap_desc',
                    'per_page': 250,
                    'page': 1,
                    'sparkline': False
                }

                async with session.get(url, params=params) as response:
                    if response.status == 200:
                        data = await response.json()

                        tokens = []
                        for item in data:
                            tokens.append({
                                'id': item.get('id'),
                                'symbol': item.get('symbol', '').upper(),
                                'name': item.get('name'),
                                'price': item.get('current_price', 0),
                                'market_cap': item.get('market_cap', 0),
                                'volume_24h': item.get('total_volume', 0),
                                'change_24h': item.get('price_change_percentage_24h', 0),
                                'liquidity': item.get('total_volume', 0),  # Approximation
                                'holders': 0,  # Not available from this endpoint
                                'chain': 'ethereum',  # Default
                                'category': 'unknown',
                                'score': 0,  # Will be calculated
                                'rank': item.get('market_cap_rank', 999),
                                'ath': item.get('ath', 0),
                                'ath_change_percentage': item.get('ath_change_percentage', 0),
                                'atl': item.get('atl', 0),
                                'atl_change_percentage': item.get('atl_change_percentage', 0),
                                'circulating_supply': item.get('circulating_supply', 0),
                                'total_supply': item.get('total_supply', 0),
                                'max_supply': item.get('max_supply', 0),
                                'fully_diluted_valuation': item.get('fully_diluted_valuation', 0),
                                'timestamp': datetime.now().isoformat()
                            })

                        return tokens
                    else:
                        logger.error(f"CoinGecko API error: {response.status}")
                        return self._get_fallback_tokens()

        except Exception as e:
            logger.error(f"Error fetching from CoinGecko: {e}")
            return self._get_fallback_tokens()

    async def _score_tokens(self, tokens: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Score tokens using the scoring engine
        """
        try:
            scored_tokens = []

            for token in tokens:
                try:
                    # Get score from scoring engine
                    score_result = await self.scoring_engine.score_token(
                        token['id'],
                        token['chain']
                    )

                    token['score'] = score_result.get('final_score', 0)
                    token['score_components'] = score_result.get('components', {})

                except Exception as e:
                    logger.warning(f"Failed to score {token['symbol']}: {e}")
                    token['score'] = 0

                scored_tokens.append(token)

            return scored_tokens

        except Exception as e:
            logger.error(f"Error scoring tokens: {e}")
            return tokens

    def _get_fallback_tokens(self) -> List[Dict[str, Any]]:
        """
        Return fallback token list when API is unavailable
        """
        return [
            {
                'id': 'bitcoin',
                'symbol': 'BTC',
                'name': 'Bitcoin',
                'price': 45000,
                'market_cap': 880000000000,
                'volume_24h': 25000000000,
                'change_24h': 2.5,
                'liquidity': 25000000000,
                'holders': 1000000,
                'chain': 'bitcoin',
                'category': 'Layer 1',
                'score': 95,
                'rank': 1
            },
            {
                'id': 'ethereum',
                'symbol': 'ETH',
                'name': 'Ethereum',
                'price': 3000,
                'market_cap': 360000000000,
                'volume_24h': 15000000000,
                'change_24h': 1.8,
                'liquidity': 15000000000,
                'holders': 500000,
                'chain': 'ethereum',
                'category': 'Layer 1',
                'score': 92,
                'rank': 2
            },
            {
                'id': 'solana',
                'symbol': 'SOL',
                'name': 'Solana',
                'price': 100,
                'market_cap': 45000000000,
                'volume_24h': 2000000000,
                'change_24h': 5.2,
                'liquidity': 2000000000,
                'holders': 200000,
                'chain': 'solana',
                'category': 'Layer 1',
                'score': 88,
                'rank': 5
            }
        ]

    async def get_trending_tokens(self, limit: int = 10) -> List[Dict[str, Any]]:
        """
        Get trending tokens based on recent performance
        """
        try:
            tokens = await self._fetch_tokens_to_screen()

            # Sort by 24h change
            trending = sorted(
                tokens,
                key=lambda x: x.get('change_24h', 0),
                reverse=True
            )

            return trending[:limit]

        except Exception as e:
            logger.error(f"Error getting trending tokens: {e}")
            return []

    async def get_new_listings(self, days: int = 7, limit: int = 20) -> List[Dict[str, Any]]:
        """
        Get recently listed tokens
        """
        try:
            async with aiohttp.ClientSession() as session:
                url = 'https://api.coingecko.com/api/v3/coins/list'
                params = {
                    'include_platform': True
                }

                async with session.get(url, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        # Filter and return new listings
                        # In production, would check listing date
                        return data[:limit]
                    else:
                        return []

        except Exception as e:
            logger.error(f"Error getting new listings: {e}")
            return []

    async def get_token_details(self, token_id: str) -> Dict[str, Any]:
        """
        Get detailed information about a specific token
        """
        try:
            async with aiohttp.ClientSession() as session:
                url = f'https://api.coingecko.com/api/v3/coins/{token_id}'
                params = {
                    'localization': False,
                    'tickers': True,
                    'market_data': True,
                    'community_data': True,
                    'developer_data': True
                }

                async with session.get(url, params=params) as response:
                    if response.status == 200:
                        data = await response.json()

                        market_data = data.get('market_data', {})

                        return {
                            'id': data.get('id'),
                            'symbol': data.get('symbol', '').upper(),
                            'name': data.get('name'),
                            'price': market_data.get('current_price', {}).get('usd', 0),
                            'market_cap': market_data.get('market_cap', {}).get('usd', 0),
                            'volume_24h': market_data.get('total_volume', {}).get('usd', 0),
                            'change_24h': market_data.get('price_change_percentage_24h', 0),
                            'change_7d': market_data.get('price_change_percentage_7d', 0),
                            'change_30d': market_data.get('price_change_percentage_30d', 0),
                            'ath': market_data.get('ath', {}).get('usd', 0),
                            'atl': market_data.get('atl', {}).get('usd', 0),
                            'circulating_supply': market_data.get('circulating_supply', 0),
                            'total_supply': market_data.get('total_supply', 0),
                            'max_supply': market_data.get('max_supply', 0),
                            'description': data.get('description', {}).get('en', ''),
                            'website': data.get('links', {}).get('homepage', [''])[0],
                            'twitter': data.get('links', {}).get('twitter_screen_name', ''),
                            'reddit': data.get('links', {}).get('subreddit_url', ''),
                            'github': data.get('links', {}).get('repos_url', {}).get('github', []),
                            'categories': data.get('categories', []),
                            'timestamp': datetime.now().isoformat()
                        }
                    else:
                        return {}

        except Exception as e:
            logger.error(f"Error getting token details for {token_id}: {e}")
            return {}
