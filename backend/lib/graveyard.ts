
    // Create Cognito User Pool
    // const userPool = new cognito.UserPool(this, 'BreaksUserPool', {
    //   userPoolName: `${appName.toLowerCase()}-userpool-${environment}`,
    //   selfSignUpEnabled: true,
    //   signInAliases: {
    //     email: true, // Allow sign-in with email (using Magic Link)
    //   },
    //   standardAttributes: {
    //     email: {
    //       required: true,
    //       mutable: true,
    //     },
    //   },
    //   autoVerify: {
    //     email: true, // Automatically verify the email for OTP (Magic Link)
    //   },
    //   mfa: cognito.Mfa.OFF, // Disable traditional MFA, we will use Magic Link (OTP) instead
    //   passwordPolicy: {
    //     minLength: 8, // You can keep this for password-based registration if you want fallback
    //     requireLowercase: true,
    //     requireUppercase: true,
    //     requireDigits: true,
    //     requireSymbols: true,
    //   },
    //   accountRecovery: cognito.AccountRecovery.EMAIL_ONLY, // Use email for recovery
    //   removalPolicy: cdk.RemovalPolicy.DESTROY, // For development only (change for production)
    //   lambdaTriggers: {
    //     // You can set triggers for custom email verifications if needed
    //   },
    //   // Enable Magic Link functionality by configuring OTP (One-Time-Password) settings
    //   signInPolicy: {
    //     allowedFirstAuthFactors: {
    //       password: true,
    //       emailOtp: true
    //     }
    //   }
    // });

    // const userPoolClient = userPool.addClient('BreaksUserPoolClient', {
    //   userPoolClientName: `${appName.toLowerCase()}-client-${environment}`,
    //   authFlows: {
    //     // userPassword: true,
    //     userSrp: true,
    //     user: true
    //   },
    //   oAuth: {
    //     flows: {
    //       authorizationCodeGrant: true,
    //     },
    //     callbackUrls: ['http://localhost:3000'],
    //     logoutUrls: ['http://localhost:3000'],
    //   },
    //   supportedIdentityProviders: [
    //     cognito.UserPoolClientIdentityProvider.COGNITO,
    //   ],
    // });

    // const magicLinkStack = new Passwordless(this, 'Passwordless', {
    //   userPool,
    //   userPoolClients: [userPoolClient],
    //   magicLink: {
    //     sesFromAddress: 'alexmaragakis@hotmail.co.uk',
    //     secretsTableProps: {
    //       removalPolicy: cdk.RemovalPolicy.DESTROY,
    //       billingMode: cdk.aws_dynamodb.BillingMode.PAY_PER_REQUEST,
    //     },
    //   },
    //   userPoolProps: {
    //     removalPolicy: cdk.RemovalPolicy.DESTROY,
    //   },
    // });

    // // Lambda function for SSR with Next.js
    // const ssrLambda = new lambda.Function(this, 'SSRLambda', {
    //   runtime: lambda.Runtime.NODEJS_18_X,
    //   handler: 'ssr.handler',
    //   code: lambda.Code.fromAsset(path.join(__dirname, '../lambda/ssr')), // Ensure you have the SSR Lambda code in the correct directory
    //   environment: {
    //     BUCKET_NAME: websiteBucket.bucketName,
    //     NEXTJS_DIST_DIR: '/var/task/.next', // Path where .next files are stored in the Lambda
    //   },
    // });

    // const amplifyApp = new amplifyAlpha.App(this, `${appName.toLowerCase()}-amplify-${environment}`, {
    //   platform: amplifyAlpha.Platform.WEB_COMPUTE,
    //   sourceCodeProvider: new amplifyAlpha.GitHubSourceCodeProvider({
    //     owner: 'dherealmark289',
    //     repository: 'Extension',
    //     oauthToken: SecretValue.secretsManager('mark-gh-token'),
    //   }),
    //   autoBranchDeletion: true, // Automatically delete branches when removed
    //   buildSpec: codebuild.BuildSpec.fromObjectToYaml({
    //     // Alternatively add a `amplify.yml` to the repo
    //     version: '1.0',
    //     frontend: {
    //       phases: {
    //         preBuild: {
    //           commands: [
    //             'pwd',
    //             'cd frontend',
    //             'npm install'
    //           ],
    //         },
    //         build: {
    //           commands: [
    //             'pwd',
    //             'npm run build'
    //           ],
    //         },
    //       },
    //       artifacts: {
    //         // baseDirectory: 'frontend/.next',
    //         baseDirectory: '.next',
    //         files: [ '**/*' ],
    //       },
    //     },
    //   }),
    // });

    // const main = amplifyApp.addBranch('main'); // `id` will be used as repo branch name
    // const dev = amplifyApp.addBranch('v4', {
    //   performanceMode: true, // optional, enables performance mode
    //   autoBuild: true
    // });
    // dev.addEnvironment('STAGE', 'dev');