#!/usr/bin/env bash
# Per-boot runtime initialization: ensure a local MongoDB instance is running
# and ready before the app terminals start.
set -euo pipefail

DBPATH="/data/db"
LOGPATH="/tmp/mongod.log"

mkdir -p "$DBPATH"

if ! pgrep -x mongod >/dev/null 2>&1; then
  echo "Starting mongod..."
  mongod --dbpath "$DBPATH" --bind_ip 127.0.0.1 --port 27017 --fork --logpath "$LOGPATH"
else
  echo "mongod already running."
fi

echo "Waiting for MongoDB to accept connections..."
for _ in $(seq 1 30); do
  if mongosh --quiet --eval 'db.runCommand({ ping: 1 })' >/dev/null 2>&1; then
    echo "MongoDB is ready."
    exit 0
  fi
  sleep 1
done

echo "MongoDB did not become ready in time." >&2
exit 1
