#!/bin/bash

echo "🚀 Starting APEX QUANTUM ULTRA Platform..."
echo "=============================================="

# Check if databases are running
echo ""
echo "🔍 Checking databases..."

# Check Redis
if redis-cli ping > /dev/null 2>&1; then
    echo "✅ Redis is running"
else
    echo "⚠️  Redis not running, starting..."
    brew services start redis
    sleep 2
fi

# Check PostgreSQL
if /opt/homebrew/opt/postgresql@15/bin/psql -d apex_quantum -c "SELECT 1" > /dev/null 2>&1; then
    echo "✅ PostgreSQL is running"
else
    echo "⚠️  PostgreSQL not running, starting..."
    brew services start postgresql@15
    sleep 3
fi

echo ""
echo "=============================================="
echo "🎯 Starting Platform Components..."
echo "=============================================="

# Kill any existing processes on our ports
echo ""
echo "🧹 Cleaning up old processes..."
lsof -ti:8000 | xargs kill -9 2>/dev/null || true
lsof -ti:8765 | xargs kill -9 2>/dev/null || true
lsof -ti:3000 | xargs kill -9 2>/dev/null || true

# Start backend in background
echo ""
echo "🔧 Starting Backend API Server..."
./venv/bin/python3 main.py > logs/backend.log 2>&1 &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"

# Wait for backend to start
echo "   Waiting for backend to initialize..."
sleep 5

# Check if backend is running
if curl -s http://localhost:8000/health > /dev/null 2>&1; then
    echo "✅ Backend API is running on http://localhost:8000"
else
    echo "❌ Backend failed to start. Check logs/backend.log"
    exit 1
fi

# Start frontend server in background
echo ""
echo "🎨 Starting Frontend Server..."
./venv/bin/python3 frontend_server.py > logs/frontend.log 2>&1 &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"

# Wait for frontend to start
sleep 2

echo ""
echo "=============================================="
echo "✅ APEX QUANTUM ULTRA is now running!"
echo "=============================================="
echo ""
echo "📊 Access Points:"
echo "   🌐 Frontend:     http://localhost:3000/apex-quantum-ultra-professional.html"
echo "   🔌 API Server:   http://localhost:8000"
echo "   📚 API Docs:     http://localhost:8000/docs"
echo "   🔗 WebSocket:    ws://localhost:8765"
echo ""
echo "📁 Logs:"
echo "   Backend:  logs/backend.log"
echo "   Frontend: logs/frontend.log"
echo ""
echo "🛑 To stop the platform:"
echo "   kill $BACKEND_PID $FRONTEND_PID"
echo "   or run: ./stop_platform.sh"
echo ""
echo "=============================================="

# Save PIDs for later
echo "$BACKEND_PID" > .backend.pid
echo "$FRONTEND_PID" > .frontend.pid

# Open browser
echo ""
echo "🌐 Opening browser..."
sleep 2
open "http://localhost:3000/apex-quantum-ultra-professional.html" 2>/dev/null || \
xdg-open "http://localhost:3000/apex-quantum-ultra-professional.html" 2>/dev/null || \
echo "   Please open http://localhost:3000/apex-quantum-ultra-professional.html in your browser"

echo ""
echo "Press Ctrl+C to view logs, or run 'tail -f logs/*.log'"
