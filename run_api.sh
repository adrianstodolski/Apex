#!/bin/bash
# APEX QUANTUM ULTRA - API Server Launcher
# Quick start script

set -e

echo "🚀 APEX QUANTUM ULTRA - Starting API Server..."
echo ""

# Check if venv exists
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found!"
    echo "Please run: python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt"
    exit 1
fi

# Activate virtual environment
echo "📦 Activating virtual environment..."
source venv/bin/activate

# Check if dependencies are installed
if ! python -c "import fastapi" 2>/dev/null; then
    echo "❌ Dependencies not installed!"
    echo "Installing dependencies..."
    pip install -r requirements.txt
fi

echo "✅ Environment ready!"
echo ""
echo "🌐 Starting API server on http://0.0.0.0:8000"
echo "📚 Swagger docs: http://localhost:8000/docs"
echo "🛑 Press Ctrl+C to stop"
echo ""

# Run the API server
python apex_api.py
