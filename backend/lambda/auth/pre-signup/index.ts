import { PreSignUpTriggerHandler } from 'aws-lambda'

export const handler: PreSignUpTriggerHandler = async (event) => {
  // event.response.autoConfirmUser = true
  event.response.autoConfirmUser = false
  event.response.autoVerifyEmail = false
  return event
}
