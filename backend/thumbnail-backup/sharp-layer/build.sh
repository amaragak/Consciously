#!/bin/bash

set -e

# Build the image
docker build -t sharp-layer .

# Create a temporary container
docker create --name sharp-container sharp-layer

# Copy out the zip to your local folder
docker cp sharp-container:/app/sharp-layer.zip ./sharp-layer.zip

# Clean up
docker rm sharp-container

echo "✅ sharp-layer.zip created successfully." 