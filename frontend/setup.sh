#!/bin/bash

echo "🎬 IMDB Frontend Setup"
echo "====================="

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
else
  echo "Dependencies already installed ✓"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start the frontend app:"
echo "  npm start"
echo ""
echo "Make sure the API server is running:"
echo "  cd .. && npm start"
echo ""
echo "Then visit: http://localhost:3000"
