/**
 * Checks the user confirmed their current password in the last 10 minutes
 * @module CheckPasswordConfirmedService
 */

const CONFIRMATION_EXPIRY_IN_MINUTES = 10

/**
 * Checks the user confirmed their current password in the last 10 minutes
 *
 * Used by the new password page. The user must have confirmed their current password, and done so no more than 10
 * minutes ago, the same as the legacy service.
 *
 * @param {module:SessionModel} session - The session instance
 *
 * @returns {boolean} true if the password was confirmed in the last 10 minutes, else false
 */
export default function checkPasswordConfirmedService(session) {
  if (!session.passwordConfirmedAt) {
    return false
  }

  const expiresAt = new Date(session.passwordConfirmedAt)

  expiresAt.setMinutes(expiresAt.getMinutes() + CONFIRMATION_EXPIRY_IN_MINUTES)

  return new Date() <= expiresAt
}
