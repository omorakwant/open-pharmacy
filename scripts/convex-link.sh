#!/usr/bin/env bash
# Connect this project to your Convex account (interactive).
# Run from project root in a real terminal: ./scripts/convex-link.sh

set -e
cd "$(dirname "$0")/.."

# Use Node 20 if available (required for Convex CLI)
if [ -n "$NVM_DIR" ] && [ -s "$NVM_DIR/nvm.sh" ]; then
  . "$NVM_DIR/nvm.sh"
  nvm use 20 2>/dev/null || nvm use 18 2>/dev/null || true
fi

echo "Linking to Convex (a browser window will open to log in)..."
npx convex dev --configure=new
