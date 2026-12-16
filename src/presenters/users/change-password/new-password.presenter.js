/**
 * Formats data for the '/users/change-password/{sessionId}/new-password' page
 * @module NewPasswordPresenter
 */

/**
 * Formats data for the '/users/change-password/{sessionId}/new-password' page
 *
 * @param {string} [confirmPassword] - The submitted confirm password, if any
 * @param {string} [password] - The submitted password, if any
 *
 * @returns {object} The data formatted for the view template
 */
export default function newPasswordPresenter(confirmPassword, password) {
  return {
    confirmPassword: confirmPassword ?? null,
    pageTitle: 'Change your password',
    password: password ?? null
  }
}
