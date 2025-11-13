#!/usr/bin/env python3
"""
APEX QUANTUM ULTRA - Main Entry Point
Professional Cryptocurrency Analytics & Trading Platform
"""

import asyncio
import logging
import sys
from pathlib import Path

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent))

# Import the complete platform from quant.py
from quant import ApexQuantumUltra, Config

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('apex_quantum.log'),
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger(__name__)


async def main():
    """
    Main entry point for APEX QUANTUM ULTRA
    """
    
    # ASCII Art Logo
    print("""
    ╔═══════════════════════════════════════════════════════════════╗
    ║                                                               ║
    ║     █████╗ ██████╗ ███████╗██╗  ██╗                        ║
    ║    ██╔══██╗██╔══██╗██╔════╝╚██╗██╔╝                        ║
    ║    ███████║██████╔╝█████╗   ╚███╔╝                         ║
    ║    ██╔══██║██╔═══╝ ██╔══╝   ██╔██╗                         ║
    ║    ██║  ██║██║     ███████╗██╔╝ ██╗                        ║
    ║    ╚═╝  ╚═╝╚═╝     ╚══════╝╚═╝  ╚═╝                        ║
    ║                                                               ║
    ║     ██████╗ ██╗   ██╗ █████╗ ███╗   ██╗████████╗██╗   ██╗███╗   ███╗║
    ║    ██╔═══██╗██║   ██║██╔══██╗████╗  ██║╚══██╔══╝██║   ██║████╗ ████║║
    ║    ██║   ██║██║   ██║███████║██╔██╗ ██║   ██║   ██║   ██║██╔████╔██║║
    ║    ██║▄▄ ██║██║   ██║██╔══██║██║╚██╗██║   ██║   ██║   ██║██║╚██╔╝██║║
    ║    ╚██████╔╝╚██████╔╝██║  ██║██║ ╚████║   ██║   ╚██████╔╝██║ ╚═╝ ██║║
    ║     ╚══▀▀═╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝   ╚═╝    ╚═════╝ ╚═╝     ╚═╝║
    ║                                                               ║
    ║     ██╗   ██╗██╗  ████████╗██████╗  █████╗                 ║
    ║     ██║   ██║██║  ╚══██╔══╝██╔══██╗██╔══██╗                ║
    ║     ██║   ██║██║     ██║   ██████╔╝███████║                ║
    ║     ██║   ██║██║     ██║   ██╔══██╗██╔══██║                ║
    ║     ╚██████╔╝███████╗██║   ██║  ██║██║  ██║                ║
    ║      ╚═════╝ ╚══════╝╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝                ║
    ║                                                               ║
    ║    The Most Advanced Cryptocurrency Analytics Platform       ║
    ║                      Version 1.0.0                          ║
    ║                                                               ║
    ╚═══════════════════════════════════════════════════════════════╝
    """)
    
    logger.info("Starting APEX QUANTUM ULTRA...")
    logger.info("=" * 60)
    
    try:
        # Create application instance
        app = ApexQuantumUltra()
        
        # Initialize all systems
        await app.initialize()
        
        logger.info("=" * 60)
        logger.info("APEX QUANTUM ULTRA is now running!")
        logger.info("API Server: http://0.0.0.0:8000")
        logger.info("WebSocket Server: ws://0.0.0.0:8765")
        logger.info("API Documentation: http://0.0.0.0:8000/docs")
        logger.info("=" * 60)
        
        # Run the application
        await app.run()
        
    except KeyboardInterrupt:
        logger.info("\nShutting down gracefully...")
    except Exception as e:
        logger.error(f"Fatal error: {e}", exc_info=True)
        sys.exit(1)


def init_database():
    """
    Initialize database tables
    """
    from sqlalchemy import create_engine
    from quant import Base, Config
    
    config = Config()
    engine = create_engine(config.database_url)
    
    logger.info("Creating database tables...")
    Base.metadata.create_all(engine)
    logger.info("Database initialized successfully!")


if __name__ == "__main__":
    # Check if running database initialization
    if len(sys.argv) > 1 and sys.argv[1] == "init-db":
        init_database()
    else:
        # Run the main application
        asyncio.run(main())
