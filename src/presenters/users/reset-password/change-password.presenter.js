/**
 * Formats data for the '/users/reset-password/{sessionId}/change-password' page
 * @module ChangePasswordPresenter
 */

/**
 * Formats data for the '/users/reset-password/{sessionId}/change-password' page
 *
 * @param {object} session - The session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function changePasswordPresenter(session) {
  const { confirmPassword, password } = session

  return {
    confirmPassword: confirmPassword ?? null,
    pageTitle: 'Change your password',
    password: password ?? null
  }
}
