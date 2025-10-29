#!/bin/bash

# Docker helper scripts for AutoDoc

echo "🐳 AutoDoc Docker Helper"
echo "========================"

case "$1" in
  build)
    echo "📦 Building Docker images..."
    docker-compose build
    ;;
  up)
    echo "🚀 Starting AutoDoc services..."
    docker-compose up -d
    echo ""
    echo "✅ Services started!"
    echo "   Backend: http://localhost:3000"
    echo "   Python Service: http://localhost:5000"
    echo ""
    echo "View logs: docker-compose logs -f"
    ;;
  down)
    echo "🛑 Stopping AutoDoc services..."
    docker-compose down
    ;;
  restart)
    echo "🔄 Restarting AutoDoc services..."
    docker-compose restart
    ;;
  logs)
    docker-compose logs -f
    ;;
  clean)
    echo "🧹 Cleaning up Docker resources..."
    docker-compose down -v
    docker system prune -f
    ;;
  *)
    echo "Usage: $0 {build|up|down|restart|logs|clean}"
    echo ""
    echo "Commands:"
    echo "  build   - Build Docker images"
    echo "  up      - Start services"
    echo "  down    - Stop services"
    echo "  restart - Restart services"
    echo "  logs    - View logs"
    echo "  clean   - Clean up Docker resources"
    exit 1
    ;;
esac
