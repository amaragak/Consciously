const awsconfig = {
  Auth: {
    region: import.meta.env.VITE_AWS_REGION || "us-west-2",
    userPoolId: import.meta.env.VITE_USER_POOL_ID || "us-west-2_XXXXXX",
    userPoolWebClientId: import.meta.env.VITE_USER_POOL_WEB_CLIENT_ID || "XXXXXXXXXXXXXXXXXXXXXXX",
    mandatorySignIn: false,
  }
};

export default awsconfig; 