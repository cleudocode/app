#!/bin/bash
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

if [ ! -f ".env" ]; then
  echo "Error: .env file not found. Please run 'node setup.mjs login' first."
  exit 1
fi

npm start
