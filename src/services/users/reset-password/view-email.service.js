/**
 * Orchestrates presenting the data for the '/users/reset-password/email' page
 *
 * @module ViewEmailService
 */

import EmailPresenter from '../../../presenters/users/reset-password/email.presenter.js'

/**
 * Orchestrates presenting the data for the '/users/reset-password/email' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewEmailService() {
  const pageData = EmailPresenter()

  return {
    ...pageData
  }
}
