/**
 * Formats data for the '/users/register/create-password/{resetGuid}' page
 * @module CreatePasswordPresenter
 */

/**
 * Formats data for the '/users/register/create-password/{resetGuid}' page
 *
 * @param {string} [confirmPassword] - The confirm password entered by the user
 * @param {string} [password] - The password entered by the user
 *
 * @returns {object} The data formatted for the view template
 */
export default function createPasswordPresenter(confirmPassword, password) {
  return {
    confirmPassword: confirmPassword ?? null,
    pageTitle: 'Create a password',
    password: password ?? null
  }
}
