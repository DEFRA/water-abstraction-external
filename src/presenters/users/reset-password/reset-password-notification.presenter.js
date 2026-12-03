/**
 * Formats the data needed to create the notification for a user who has asked to reset their password
 * @module ResetPasswordNotificationPresenter
 */

import ServerConfig from 'water-abstraction-engine/config/server.config.js'

/**
 * Formats the data needed to create the notification for a user who has asked to reset their password
 *
 * The email contains the link the user follows to change their password. For now this is the legacy change password
 * page.
 *
 * @param {string} email - The email address of the user
 * @param {string} resetGuid - The reset GUID for the user
 *
 * @returns {object} The data needed to create the notification
 */
export default function resetPasswordNotificationPresenter(email, resetGuid) {
  const { external } = ServerConfig.domains

  return {
    messageRef: 'password_reset_email',
    messageType: 'email',
    personalisation: {
      reset_url: `${external}/ext/users/reset-password/change-password/setup/${resetGuid}`
    },
    recipient: email
  }
}
