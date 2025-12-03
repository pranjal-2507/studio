# Configuration
$PROJECT_ID = "newtral-labs"
$REGION = "asia-south1"
$SERVICE_NAME = "newtral-studio"
$IMAGE_NAME = "asia-south1-docker.pkg.dev/$PROJECT_ID/docker/$SERVICE_NAME"

Write-Host "🚀 Deploying $SERVICE_NAME to Cloud Run..." -ForegroundColor Cyan

# Set the project
Write-Host "📋 Setting GCP project to $PROJECT_ID..." -ForegroundColor Yellow
gcloud config set project $PROJECT_ID

# Build the Docker image
Write-Host "🔨 Building Docker image..." -ForegroundColor Yellow
docker build -t "${IMAGE_NAME}:latest" .

# Configure Docker to use gcloud as a credential helper
Write-Host "🔐 Configuring Docker authentication..." -ForegroundColor Yellow
gcloud auth configure-docker "$REGION-docker.pkg.dev"

# Push the image to Artifact Registry
Write-Host "📤 Pushing image to Artifact Registry..." -ForegroundColor Yellow
docker push "${IMAGE_NAME}:latest"

# Deploy to Cloud Run
Write-Host "☁️  Deploying to Cloud Run..." -ForegroundColor Yellow
gcloud run deploy $SERVICE_NAME `
  --image "${IMAGE_NAME}:latest" `
  --region $REGION `
  --platform managed `
  --allow-unauthenticated `
  --port 8080

Write-Host "✅ Deployment complete!" -ForegroundColor Green
Write-Host "🌐 Your service is available at:" -ForegroundColor Cyan
gcloud run services describe $SERVICE_NAME --region $REGION --format 'value(status.url)'
