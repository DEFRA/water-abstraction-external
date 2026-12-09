/**
 * Orchestrates saving the security code and sending it in a letter when the '/licences/add/{sessionId}/check' page is
 * submitted
 *
 * @module SubmitCheckService
 */

import DeleteSessionDal from 'water-abstraction-engine/dal/delete-session.dal.js'
import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import CreateNotificationDal from '../../../dal/notifications/create-notification.dal.js'
import CreateUserVerificationDal from '../../../dal/licences/add/create-user-verification.dal.js'
import GenerateSecurityCodeService from './generate-security-code.service.js'
import SecurityCodeNotificationPresenter from '../../../presenters/licences/add/security-code-notification.presenter.js'
import SendSecurityCodeLetterService from './send-security-code-letter.service.js'

/**
 * Orchestrates saving the security code and sending it in a letter when the '/licences/add/{sessionId}/check' page is
 * submitted
 *
 * We create a user verification for the licence being added, with a new security code. It links the user directly to
 * the licence, by its licence document header.
 *
 * We then create the security code letter notification for the licence being added, and send it. The letter is sent in
 * the background so the user is not kept waiting on Notify.
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} auth - The auth object taken from `request.auth` containing user details
 *
 * @returns {Promise<object>} An object containing the URL of the 'letter sent' page for the notification
 */
export default async function submitCheckService(sessionId, auth) {
  const session = await FetchSessionDal(sessionId)

  const { id: userId } = auth.credentials.user

  const securityCode = GenerateSecurityCodeService()

  await CreateUserVerificationDal(userId, session.licenceDocumentHeaderId, securityCode)

  const notificationData = SecurityCodeNotificationPresenter(session, securityCode)

  const notification = await CreateNotificationDal(notificationData)

  SendSecurityCodeLetterService(notification)

  await DeleteSessionDal(sessionId)

  return {
    redirectUrl: `/ext/licences/add/letter-sent/${notification.id}`
  }
}
