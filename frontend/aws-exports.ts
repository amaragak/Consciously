const awsconfig = {
  Auth: {
    region: "us-west-2", // Your AWS region
    userPoolId: "us-west-2_XXXXXX", // Your Cognito User Pool ID
    userPoolWebClientId: "XXXXXXXXXXXXXXXXXXXXXXX", // Your Cognito User Pool App Client ID
    mandatorySignIn: false,
  },
};

export default awsconfig;
