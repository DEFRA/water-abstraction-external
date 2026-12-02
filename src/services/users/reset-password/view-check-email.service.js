/**
 * Orchestrates presenting the data for the '/users/reset-password/check-email' page
 * @module ViewCheckEmailService
 */

import CheckEmailPresenter from '../../../presenters/users/reset-password/check-email.presenter.js'

/**
 * Orchestrates presenting the data for the '/users/reset-password/check-email' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewCheckEmailService() {
  const pageData = CheckEmailPresenter()

  return {
    ...pageData
  }
}
