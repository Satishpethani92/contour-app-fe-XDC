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

docker_start_staging() {
  CONTOUR_PROXY_SERVER=staging docker compose -p contour up
}

# Start with HTTPS enabled
docker_start_https() {
  CONTOUR_PROXY_SERVER=${1:-dev5} HTTPS=true docker compose -p contour up
}

# Start with specific node configuration
docker_start_node() {
  CONTOUR_PROXY_SERVER=local HTTPS=true CONTOUR_NODE=$1 PORT=${2:-8081} docker compose -p contour up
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
  echo "Examples:"
  echo "  ./docker/run.sh local"
  echo "  ./docker/run.sh dev dev3"
  echo "  ./docker/run.sh https"
  echo "  ./docker/run.sh node bank-a 8083"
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
  staging)
    docker_start_staging
    ;;
  https)
    docker_start_https $2
    ;;
  node)
    docker_start_node $2 $3
    ;;
  *)
    show_usage
    ;;
esac
