/**
 * Fetches a notification
 * @module FetchNotificationDal
 */

import NotificationModel from 'water-abstraction-engine/models/notification.model.js'

/**
 * Fetches a notification
 *
 * @param {string} notificationId - The UUID of the notification to fetch
 *
 * @returns {Promise<object>} The notification's ID and personalisation
 */
export default async function fetchNotificationDal(notificationId) {
  return NotificationModel.query().findById(notificationId).select(['id', 'personalisation'])
}
