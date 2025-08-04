#!/bin/bash

set -e

echo "🔧 Building thumbnail generator..."
docker build -t thumbnail-generator .

echo "📦 Creating container..."
docker create --name tg thumbnail-generator

echo "📁 Copying dist + node_modules..."
rm -rf dist node_modules lambda.zip
docker cp tg:/app/dist ./dist
docker cp tg:/app/node_modules ./node_modules

echo "🧹 Cleaning up..."
docker rm tg

echo "🗜️ Zipping Lambda..."
zip -r lambda.zip dist node_modules

echo "✅ Done! lambda.zip is ready to deploy." 