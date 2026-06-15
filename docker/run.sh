#!/bin/bash

# Helper script for running different Docker development configurations
# This script should be run from the project root: ./docker/run.sh

# Set the directory containing this script
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR" || exit

# Start with local backend
docker_start_local() {
  CONTOUR_PROXY_SERVER=local docker compose -p contour up
}

# Start with dev environment
docker_start_dev() {
  CONTOUR_PROXY_SERVER=${1:-dev5} docker compose -p contour up
}

# Start with HTTPS enabled
docker_start_https() {
  CONTOUR_PROXY_SERVER=${1:-dev5} HTTPS=true docker compose -p contour up
}

# Start with specific node configuration
docker_start_node() {
  CONTOUR_PROXY_SERVER=local HTTPS=true CONTOUR_NODE=$1 PORT=${2:-8081} docker compose -p contour up
}

docker_build_artifacts() {
  cd ..
  
  # Build Docker image and run build
  docker build \
    -f ./docker/Build.Dockerfile \
    -t contour-app-fe-build \
    .
  
  # Check if build was successful
  if [ $? -eq 0 ]; then
    # Create a temporary container to extract artifacts
    echo ""
    echo "Extracting artifacts from build container..."
    CONTAINER_ID=$(docker create contour-app-fe-build)
    
    # Remove existing dist directory if it exists
    if [ -d "dist" ]; then
      echo "Removing existing dist directory..."
      rm -rf dist
    fi
    
    # Copy artifacts from container
    docker cp "$CONTAINER_ID:/app/dist" ./dist
    docker cp "$CONTAINER_ID:/app/version.txt" ./version.txt
    
    # Clean up container
    docker rm "$CONTAINER_ID"
    
    echo ""
    echo "✓ Build completed successfully!"
    echo "  - Artifacts location: dist/"
    echo "  - Version file: version.txt"
    
    if [ -f "version.txt" ]; then
      VERSION=$(cat version.txt)
      echo "  - Package version: $VERSION"
    fi
  else
    echo "✗ Build failed!"
    exit 1
  fi
}

# Show usage information
show_usage() {
  echo "Usage: ./docker/run.sh [command] [options]"
  echo ""
  echo "Commands:"
  echo "  local                          - Start with local backend"
  echo "  dev [env]                      - Start with dev environment (default: dev5)"
  echo "  https [env]                    - Start with HTTPS enabled (default: dev5)"
  echo "  node [name] [port]             - Start with specific node configuration"
  echo "  build-artifacts [options]      - Build production artifacts in Docker (like pipeline)"
  echo ""
  echo "Build Artifacts Options:"
  echo "  --debug-mode [true|false]      - Enable debug mode (default: true)"
  echo "  --product-name [Xalts|Contour] - Set product name (default: Xalts)"
  echo "  --react-profiling [true|false] - Enable React profiling (default: true)"
  echo ""
  echo "Examples:"
  echo "  ./docker/run.sh local"
  echo "  ./docker/run.sh dev dev3"
  echo "  ./docker/run.sh https"
  echo "  ./docker/run.sh node bank-a 8083"
  echo "  ./docker/run.sh build-artifacts"
  echo ""
  echo "Note: build-artifacts requires NPM_USERNAME, NPM_READ_ WRITE_PASSWORD, and NPM_EMAIL"
  echo "      environment variables to be set for Azure Artifacts authentication."
}

# Parse command
case "$1" in
  local)
    docker_start_local
    ;;
  dev)
    docker_start_dev $2
    ;;
  https)
    docker_start_https $2
    ;;
  node)
    docker_start_node $2 $3
    ;;
  build-artifacts)
    docker_build_artifacts
    ;;
  *)
    show_usage
    ;;
esac
