/**
 * Orchestrates presenting the data for the '' page
 *
 * @module ViewResendEmailService
 */

import ResendEmailPresenter from '../../../presenters/users/register/resend-email.presenter.js'

/**
 * Orchestrates presenting the data for the '' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewResendEmailService() {
  const pageData = ResendEmailPresenter()

  return {
    ...pageData
  }
}
