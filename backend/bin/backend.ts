#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { BackendStack } from '../lib/backend-stack';

const app = new cdk.App();
const environment = app.node.tryGetContext('environment') || 'dev';

new BackendStack(app, `ConciouslyExtensionStack-${environment}`, {
  environment,
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  },
  description: `Conciously Extension Infrastructure - ${environment}`,
  tags: {
    Project: 'Conciously Extension',
    Environment: environment,
    ManagedBy: 'CDK',
  },
}); 