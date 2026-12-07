/**
 * Orchestrates sending the security code letter for the '/licences/add/{sessionId}/check' page
 *
 * @module SubmitCheckService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import CreateNotificationDal from '../../../dal/notifications/create-notification.dal.js'
import SecurityCodeNotificationPresenter from '../../../presenters/licences/add/security-code-notification.presenter.js'
import SendSecurityCodeLetterService from './send-security-code-letter.service.js'

/**
 * Orchestrates sending the security code letter for the '/licences/add/{sessionId}/check' page
 *
 * Creates the security code letter notification for the licence being added, then sends it. The letter is sent in the
 * background so the user is not kept waiting on Notify.
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} An object containing the URL of the 'letter sent' page for the notification
 */
export default async function submitCheckService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  const notificationData = SecurityCodeNotificationPresenter(session)

  const notification = await CreateNotificationDal(notificationData)

  SendSecurityCodeLetterService(notification)

  return {
    redirectUrl: `/ext/licences/add/letter-sent/${notification.id}`
  }
}
