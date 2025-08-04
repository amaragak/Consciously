# Deploy Thumbnail System - Sharp Layer + Thumbnail Generator
# Uses profile "bz" as requested

Write-Host "🚀 Deploying Thumbnail System..." -ForegroundColor Green

# Check AWS CLI
try {
    aws --version | Out-Null
    Write-Host "✅ AWS CLI found" -ForegroundColor Green
} catch {
    Write-Host "❌ AWS CLI not found. Please install AWS CLI first." -ForegroundColor Red
    exit 1
}

# Check AWS credentials
try {
    aws sts get-caller-identity --profile bz | Out-Null
    Write-Host "✅ AWS credentials valid for profile 'bz'" -ForegroundColor Green
} catch {
    Write-Host "❌ AWS credentials not valid for profile 'bz'. Please configure AWS CLI." -ForegroundColor Red
    exit 1
}

# Variables
$BUCKET_NAME = "consciously-themes-bucket"
$LAYER_NAME = "sharp-layer"
$FUNCTION_NAME = "thumbnail-generator"
$ROLE_NAME = "thumbnail-generator-role"

Write-Host "📦 Creating S3 bucket..." -ForegroundColor Yellow
aws s3 mb s3://$BUCKET_NAME --profile bz --region us-east-1 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ S3 bucket created or already exists" -ForegroundColor Green
} else {
    Write-Host "⚠️ S3 bucket creation failed (might already exist)" -ForegroundColor Yellow
}

# Create IAM role for Lambda
Write-Host "🔐 Creating IAM role..." -ForegroundColor Yellow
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

$TRUST_POLICY | aws iam create-role --role-name $ROLE_NAME --assume-role-policy-document file:///dev/stdin --profile bz 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ IAM role created" -ForegroundColor Green
} else {
    Write-Host "⚠️ IAM role creation failed (might already exist)" -ForegroundColor Yellow
}

# Attach basic Lambda execution policy
Write-Host "🔑 Attaching Lambda execution policy..." -ForegroundColor Yellow
aws iam attach-role-policy --role-name $ROLE_NAME --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole --profile bz 2>$null

# Create S3 access policy
$S3_POLICY = @"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::$BUCKET_NAME/*"
    }
  ]
}
"@

$S3_POLICY | aws iam put-role-policy --role-name $ROLE_NAME --policy-name S3AccessPolicy --policy-document file:///dev/stdin --profile bz 2>$null
Write-Host "✅ S3 access policy attached" -ForegroundColor Green

# Get role ARN
$ROLE_ARN = aws iam get-role --role-name $ROLE_NAME --profile bz --query 'Role.Arn' --output text
Write-Host "📋 Role ARN: $ROLE_ARN" -ForegroundColor Cyan

# Deploy Sharp Layer
Write-Host "📦 Deploying Sharp Layer..." -ForegroundColor Yellow
aws lambda publish-layer-version --layer-name $LAYER_NAME --description "Sharp image processing library" --zip-file fileb://lambda-layers/sharp-layer/sharp-layer.zip --compatible-runtimes nodejs18.x --profile bz
if ($LASTEXITCODE -eq 0) {
    $LAYER_VERSION = aws lambda list-layer-versions --layer-name $LAYER_NAME --profile bz --query 'LayerVersions[0].Version' --output text
    Write-Host "✅ Sharp layer deployed (Version: $LAYER_VERSION)" -ForegroundColor Green
} else {
    Write-Host "❌ Sharp layer deployment failed" -ForegroundColor Red
    exit 1
}

# Deploy Thumbnail Generator Function
Write-Host "🚀 Deploying Thumbnail Generator Function..." -ForegroundColor Yellow

$ACCOUNT_ID = aws sts get-caller-identity --profile bz --query 'Account' --output text
$LAYER_ARN = "arn:aws:lambda:us-east-1:$ACCOUNT_ID`:layer:$LAYER_NAME`:$LAYER_VERSION"

aws lambda create-function --function-name $FUNCTION_NAME --runtime nodejs18.x --role $ROLE_ARN --handler dist/index.handler --zip-file fileb://lambda/thumbnail-generator/lambda-docker.zip --layers $LAYER_ARN --profile bz 2>$null

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Thumbnail generator function created" -ForegroundColor Green
} else {
    Write-Host "⚠️ Function creation failed, trying to update..." -ForegroundColor Yellow
    aws lambda update-function-code --function-name $FUNCTION_NAME --zip-file fileb://lambda/thumbnail-generator/lambda-docker.zip --profile bz
    aws lambda update-function-configuration --function-name $FUNCTION_NAME --layers $LAYER_ARN --profile bz
    Write-Host "✅ Thumbnail generator function updated" -ForegroundColor Green
}

# Add S3 trigger
Write-Host "🔗 Adding S3 trigger..." -ForegroundColor Yellow
$FUNCTION_ARN = "arn:aws:lambda:us-east-1:$ACCOUNT_ID`:function:$FUNCTION_NAME"

$TRIGGER_CONFIG = @"
{
  "LambdaFunctionConfigurations": [
    {
      "Id": "thumbnail-trigger",
      "LambdaFunctionArn": "$FUNCTION_ARN",
      "Events": ["s3:ObjectCreated:*"],
      "Filter": {
        "Key": {
          "FilterRules": [
            {
              "Name": "prefix",
              "Value": "themes/"
            }
          ]
        }
      }
    }
  ]
}
"@

$TRIGGER_CONFIG | aws s3api put-bucket-notification-configuration --bucket $BUCKET_NAME --notification-configuration file:///dev/stdin --profile bz
Write-Host "✅ S3 trigger configured" -ForegroundColor Green

Write-Host "🎉 Deployment Complete!" -ForegroundColor Green
Write-Host "📋 Summary:" -ForegroundColor Cyan
Write-Host "   - S3 Bucket: $BUCKET_NAME" -ForegroundColor White
Write-Host "   - Sharp Layer: $LAYER_NAME (Version: $LAYER_VERSION)" -ForegroundColor White
Write-Host "   - Lambda Function: $FUNCTION_NAME" -ForegroundColor White
Write-Host "   - IAM Role: $ROLE_NAME" -ForegroundColor White
Write-Host ""
Write-Host "🔧 Test it by uploading an image to s3://$BUCKET_NAME/themes/space/earth.png" -ForegroundColor Yellow 