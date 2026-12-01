/**
 * Orchestrates presenting the data for the '/users/register/resend-email' page
 *
 * @module ViewResendEmailService
 */

import ResendEmailPresenter from '../../../presenters/users/register/resend-email.presenter.js'

/**
 * Orchestrates presenting the data for the '/users/register/resend-email' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewResendEmailService() {
  const pageData = ResendEmailPresenter()

  return {
    ...pageData
  }
}
