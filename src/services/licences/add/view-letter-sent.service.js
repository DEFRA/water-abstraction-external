/**
 * Orchestrates fetching and presenting the data for the '/licences/add/letter-sent/{notificationId}' page
 *
 * @module ViewLetterSentService
 */

import FetchNotificationDal from '../../../dal/notifications/fetch-notification.dal.js'
import LetterSentPresenter from '../../../presenters/licences/add/letter-sent.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '/licences/add/letter-sent/{notificationId}' page
 *
 * @param {string} notificationId - The UUID of the security code letter notification
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewLetterSentService(notificationId) {
  const notification = await FetchNotificationDal(notificationId)

  const pageData = LetterSentPresenter(notification)

  return {
    activeNavBar: 'manage-access',
    ...pageData
  }
}
