import { APIGatewayProxyHandler } from 'aws-lambda'
import { randomDigits } from 'crypto-secure-random-digit'
import { CognitoIdentityServiceProvider, SES } from 'aws-sdk'
import { createResponse } from '../../utils/cors'

const cisp = new CognitoIdentityServiceProvider()
const ses = new SES({ region: process.env.AWS_REGION })

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const { email, extensionUrl } = JSON.parse(event.body || '{}')
    if (!email) throw Error()
    if (!extensionUrl) throw Error()

    // set the code in custom attributes
    const authChallenge = randomDigits(6).join('')
    await cisp
      .adminUpdateUserAttributes({
        UserAttributes: [
          {
            Name: 'custom:authChallenge',
            Value: `${authChallenge},${Date.now()}`,
          },
        ],
        UserPoolId: process.env.USER_POOL_ID!,
        Username: email,
      })
      .promise()

    await sendEmail(email, authChallenge, extensionUrl)

    return createResponse(200, {
      message: `A link has been sent to ${email}`,
    })
  } catch (e) {
    console.error(e)
    return createResponse(400, {
      message: `Couldn't process the request. Please try after some time.`,
    })
  }
}

async function sendEmail(emailAddress: string, authChallenge: string, extensionUrl: string) {
  const MAGIC_LINK = `${extensionUrl}?email=${emailAddress}&code=${authChallenge}`

  const html = `
    <html><body>
    <p>Here's your link:</p>
    <h3>
      <a target="_blank" rel="noopener noreferrer" href="${MAGIC_LINK}">Click to sign-in</a>
    </h3>
    </body></html>
  `.trim()

  const params: SES.SendEmailRequest = {
    Destination: { ToAddresses: [emailAddress] },
    Message: {
      Body: {
        Html: {
          Charset: 'UTF-8',
          Data: html,
        },
        Text: {
          Charset: 'UTF-8',
          Data: `Here's your link (copy and paste in the browser): ${MAGIC_LINK}`,
        },
      },
      Subject: {
        Charset: 'UTF-8',
        Data: 'Login link',
      },
    },
    Source: process.env.SES_FROM_ADDRESS || 'alexmaragakis@hotmail.co.uk',
  }

  try {
    const result = await ses.sendEmail(params).promise();
    console.log('Email sent successfully:', result);
  } catch (err) {
    console.error('Error sending email:', err);
    throw err;
  }
}