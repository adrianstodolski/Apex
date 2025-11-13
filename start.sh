#!/bin/bash

# APEX QUANTUM ULTRA - Startup Script
# This script starts all components of the platform

echo "🚀 Starting APEX QUANTUM ULTRA Platform..."
echo "=========================================="

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found. Please run: python3 -m venv venv"
    exit 1
fi

# Activate virtual environment
source venv/bin/activate

# Check if PostgreSQL is running
if ! pgrep -x "postgres" > /dev/null; then
    echo "⚠️  PostgreSQL is not running. Starting..."
    brew services start postgresql@15
    sleep 2
fi

# Check if Redis is running
if ! pgrep -x "redis-server" > /dev/null; then
    echo "⚠️  Redis is not running. Starting..."
    brew services start redis
    sleep 2
fi

echo ""
echo "✅ Databases are running"
echo ""

# Create log directory
mkdir -p logs

# Start backend (main platform)
echo "🔧 Starting Backend Platform..."
./venv/bin/python3 main.py > logs/backend.log 2>&1 &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"

# Wait for backend to start
sleep 5

# Start frontend server
echo "🎨 Starting Frontend Server..."
./venv/bin/python3 frontend_server.py > logs/frontend.log 2>&1 &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"

echo ""
echo "=========================================="
echo "✅ APEX QUANTUM ULTRA is running!"
echo "=========================================="
echo ""
echo "📊 Frontend:  http://localhost:3000/apex-quantum-ultra-professional.html"
echo "🔌 API:       http://localhost:8000"
echo "📖 API Docs:  http://localhost:8000/docs"
echo "🔄 WebSocket: ws://localhost:8765"
echo ""
echo "📝 Logs:"
echo "   Backend:  tail -f logs/backend.log"
echo "   Frontend: tail -f logs/frontend.log"
echo ""
echo "🛑 To stop: kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "Press Ctrl+C to stop all services..."
echo ""

# Save PIDs to file
echo "$BACKEND_PID" > logs/backend.pid
echo "$FRONTEND_PID" > logs/frontend.pid

# Wait for Ctrl+C
trap "echo ''; echo '🛑 Stopping services...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; rm -f logs/*.pid; echo '✅ Stopped'; exit 0" INT

# Keep script running
wait
