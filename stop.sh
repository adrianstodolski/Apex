#!/bin/bash

# APEX QUANTUM ULTRA - Stop Script

echo "🛑 Stopping APEX QUANTUM ULTRA Platform..."

# Kill processes from PID files
if [ -f "logs/backend.pid" ]; then
    BACKEND_PID=$(cat logs/backend.pid)
    kill $BACKEND_PID 2>/dev/null && echo "✅ Backend stopped (PID: $BACKEND_PID)"
    rm -f logs/backend.pid
fi

if [ -f "logs/frontend.pid" ]; then
    FRONTEND_PID=$(cat logs/frontend.pid)
    kill $FRONTEND_PID 2>/dev/null && echo "✅ Frontend stopped (PID: $FRONTEND_PID)"
    rm -f logs/frontend.pid
fi

# Also kill by process name as backup
pkill -f "python3 main.py" 2>/dev/null
pkill -f "python3 frontend_server.py" 2>/dev/null

echo "✅ All services stopped"
