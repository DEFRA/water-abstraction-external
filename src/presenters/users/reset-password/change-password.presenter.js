/**
 * Formats data for the '/users/reset-password/change-password/{resetGuid}' page
 * @module ChangePasswordPresenter
 */

/**
 * Formats data for the '/users/reset-password/change-password/{resetGuid}' page
 *
 * @param {string} [confirmPassword] - The submitted confirm password, if any
 * @param {string} [password] - The submitted password, if any
 *
 * @returns {object} The data formatted for the view template
 */
export default function changePasswordPresenter(confirmPassword, password) {
  return {
    confirmPassword: confirmPassword ?? null,
    pageTitle: 'Change your password',
    password: password ?? null
  }
}
