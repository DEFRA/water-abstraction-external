/**
 * Orchestrates presenting the data for the '/users/reset-password' page
 *
 * @module ViewResetPasswordService
 */

import ResetPasswordPresenter from '../../../presenters/users/reset-password.presenter.js'

/**
 * Orchestrates presenting the data for the '/users/reset-password' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewResetPasswordService() {
  const pageData = ResetPasswordPresenter()

  return {
    ...pageData
  }
}
