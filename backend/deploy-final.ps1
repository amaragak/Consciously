# Final deployment script with correct file paths
Write-Host "Deploying Thumbnail System..." -ForegroundColor Green

# Check AWS CLI
aws --version
if ($LASTEXITCODE -ne 0) {
    Write-Host "AWS CLI not found" -ForegroundColor Red
    exit 1
}

# Check AWS credentials
aws sts get-caller-identity --profile bz
if ($LASTEXITCODE -ne 0) {
    Write-Host "AWS credentials not valid for profile 'bz'" -ForegroundColor Red
    exit 1
}

Write-Host "AWS CLI and credentials OK" -ForegroundColor Green

# Variables - Using existing bucket
$BUCKET_NAME = "conciouslyextension-media-dev"
$LAYER_NAME = "sharp-layer"
$FUNCTION_NAME = "thumbnail-generator"
$ROLE_NAME = "thumbnail-generator-role"

Write-Host "Using existing bucket: $BUCKET_NAME" -ForegroundColor Green

# Create trust policy file
$TRUST_POLICY = @"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
"@

$TRUST_POLICY | Out-File -FilePath "trust-policy.json" -Encoding UTF8

Write-Host "Creating IAM role..." -ForegroundColor Yellow
aws iam create-role --role-name $ROLE_NAME --assume-role-policy-document file://trust-policy.json --profile bz

Write-Host "Attaching Lambda execution policy..." -ForegroundColor Yellow
aws iam attach-role-policy --role-name $ROLE_NAME --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole --profile bz

Write-Host "Deploying Sharp Layer..." -ForegroundColor Yellow
aws lambda publish-layer-version --layer-name $LAYER_NAME --description "Sharp image processing library" --zip-file fileb://lambda-layers/sharp-layer/sharp-layer-new.zip --compatible-runtimes nodejs18.x --profile bz

Write-Host "Deploying Thumbnail Generator Function..." -ForegroundColor Yellow
aws lambda create-function --function-name $FUNCTION_NAME --runtime nodejs18.x --role arn:aws:iam::$(aws sts get-caller-identity --profile bz --query Account --output text):role/$ROLE_NAME --handler dist/index.handler --zip-file fileb://lambda/thumbnail-generator/lambda-docker.zip --profile bz

# Clean up
Remove-Item "trust-policy.json" -ErrorAction SilentlyContinue

Write-Host "Deployment Complete!" -ForegroundColor Green 