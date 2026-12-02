/**
 * Orchestrates presenting the data for the '/users/register/resend-email/check-email' page
 *
 * @module ViewResendCheckEmailService
 */

import ResendCheckEmailPresenter from '../../../presenters/users/register/resend-check-email.presenter.js'

/**
 * Orchestrates presenting the data for the '/users/register/resend-email/check-email' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewResendCheckEmailService() {
  const pageData = ResendCheckEmailPresenter()

  return {
    ...pageData
  }
}
