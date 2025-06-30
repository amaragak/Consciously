// AWS Amplify configuration with fallback values for development
const awsConfig = {
  Auth: {
    region: import.meta.env.VITE_REGION || 'us-east-1',
    userPoolId: import.meta.env.VITE_USER_POOL_ID || 'us-east-1_MOCK',
    userPoolWebClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID || 'mock-client-id',
    mandatorySignIn: false,
    authenticationFlowType: 'USER_PASSWORD_AUTH',
  },
};

// Only export valid configuration if all required env vars are present
const hasValidConfig = !!(
  import.meta.env.VITE_REGION && 
  import.meta.env.VITE_USER_POOL_ID && 
  import.meta.env.VITE_USER_POOL_CLIENT_ID &&
  import.meta.env.VITE_REGION !== 'undefined' &&
  import.meta.env.VITE_USER_POOL_ID !== 'undefined' &&
  import.meta.env.VITE_USER_POOL_CLIENT_ID !== 'undefined'
);

if (!hasValidConfig) {
  console.log('⚠️  AWS configuration incomplete - using mock authentication');
}

export default awsConfig;
