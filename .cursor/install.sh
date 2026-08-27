#!/usr/bin/env bash
# Idempotent repository bootstrap: installs JS dependencies for every workspace
# and creates a local development .env for the server if one is not present.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "Installing root dependencies..."
npm install

echo "Installing client dependencies..."
npm install --prefix client

echo "Installing admin dependencies..."
npm install --prefix admin

echo "Installing server dependencies..."
npm install --prefix server

if [ ! -f server/.env ]; then
  echo "Creating server/.env for local development..."
  cat > server/.env <<'EOF'
MONGODB_URI=mongodb://127.0.0.1:27017/musab-fashion
JWT_SECRET=dev-local-secret-change-me-0123456789abcdef
ADMIN_EMAIL=admin@musabfashion.com
ADMIN_PASSWORD=admin123
EOF
fi

echo "Install complete."
