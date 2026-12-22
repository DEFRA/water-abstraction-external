/**
 * Formats the data needed to create the password locked email notification
 * @module PasswordLockedNotificationPresenter
 */

import ServerConfig from 'water-abstraction-engine/config/server.config.js'

/**
 * Formats the data needed to create the password locked email notification
 *
 * @param {string} email - The email address of the user
 * @param {string} resetGuid - The reset GUID used in the link to reset their password
 *
 * @returns {object} the data needed to create the notification
 */
export default function passwordLockedNotificationPresenter(email, resetGuid) {
  const { external } = ServerConfig.domains

  return {
    messageRef: 'password_locked_email',
    messageType: 'email',
    personalisation: {
      reset_url: `${external}/ext/users/reset-password/change-password/setup/${resetGuid}`
    },
    recipient: email
  }
}
