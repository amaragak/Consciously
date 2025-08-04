# Add S3 trigger to the thumbnail generator
Write-Host "Adding S3 trigger..." -ForegroundColor Green

$BUCKET_NAME = "conciouslyextension-media-dev"
$FUNCTION_NAME = "thumbnail-generator"

# Get account ID
$ACCOUNT_ID = aws sts get-caller-identity --profile bz --query Account --output text
$FUNCTION_ARN = "arn:aws:lambda:eu-west-1:$ACCOUNT_ID`:function:$FUNCTION_NAME"

Write-Host "Function ARN: $FUNCTION_ARN" -ForegroundColor Cyan

# Create trigger configuration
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

$TRIGGER_CONFIG | Out-File -FilePath "trigger-config.json" -Encoding UTF8

Write-Host "Adding S3 trigger..." -ForegroundColor Yellow
aws s3api put-bucket-notification-configuration --bucket $BUCKET_NAME --notification-configuration file://trigger-config.json --profile bz

# Clean up
Remove-Item "trigger-config.json" -ErrorAction SilentlyContinue

Write-Host "S3 trigger added successfully!" -ForegroundColor Green
Write-Host "Test it by uploading an image to s3://$BUCKET_NAME/themes/space/earth.png" -ForegroundColor Yellow 