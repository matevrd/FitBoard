#!/bin/bash
set -e
MODE=$1

echo "Stopping and cleaning up containers..."
docker compose down --volumes --remove-orphans

if [ "$MODE" == "server" ]; then
    echo "Starting in SERVER mode..."
    docker compose -f docker-compose.server.yml up --build -d
    echo "FitBoard is running on the server!"
    echo "Frontend: http://devstud.imn.htwk-leipzig.de/dev5/"
    echo "Backend:  http://devstud.imn.htwk-leipzig.de/dev5/api"
else
    echo "Starting in LOCAL mode..."
    docker compose up --build -d
    echo "FitBoard is running locally!"
    echo "Frontend: http://localhost:5173/dev5/"
    echo "Backend:  http://localhost:3000"
fi