#!/bin/bash

# Configuration
PROJECT_ID="newtral-labs"
REGION="asia-south1"
SERVICE_NAME="newtral-studio"
IMAGE_NAME="asia-south1-docker.pkg.dev/${PROJECT_ID}/docker/${SERVICE_NAME}"

echo "🚀 Deploying ${SERVICE_NAME} to Cloud Run..."

# Set the project
echo "📋 Setting GCP project to ${PROJECT_ID}..."
gcloud config set project ${PROJECT_ID}

# Build the Docker image
echo "🔨 Building Docker image..."
docker build -t ${IMAGE_NAME}:latest .

# Configure Docker to use gcloud as a credential helper
echo "🔐 Configuring Docker authentication..."
gcloud auth configure-docker ${REGION}-docker.pkg.dev

# Push the image to Artifact Registry
echo "📤 Pushing image to Artifact Registry..."
docker push ${IMAGE_NAME}:latest

# Deploy to Cloud Run
echo "☁️  Deploying to Cloud Run..."
gcloud run deploy ${SERVICE_NAME} \
  --image ${IMAGE_NAME}:latest \
  --region ${REGION} \
  --platform managed \
  --allow-unauthenticated \
  --port 8080

echo "✅ Deployment complete!"
echo "🌐 Your service is available at:"
gcloud run services describe ${SERVICE_NAME} --region ${REGION} --format 'value(status.url)'
