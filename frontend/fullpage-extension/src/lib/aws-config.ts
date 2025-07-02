const awsconfig = {
  Auth: {
    region: import.meta.env.VITE_REGION || "eu-west-1",
    userPoolId: import.meta.env.VITE_USER_POOL_ID || "eu-west-1_41rPj2jTK",
    userPoolWebClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID || "4iue63sg1lilfkucfl02sn05kr",
    mandatorySignIn: import.meta.env.VITE_MANDATORY_SIGN_IN === 'true' || false,
  }
};

export default awsconfig; 