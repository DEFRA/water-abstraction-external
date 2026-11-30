/**
 * Formats data for the '/users/register/resend-email' page
 * @module ResendEmailPresenter
 */

import { formatEmail } from 'water-abstraction-engine/presenters/base.presenter.js'

/**
 * Formats data for the '/users/register/resend-email' page
 *
 * @param {string} [email] - The email address entered by the user, if any
 *
 * @returns {object} The data formatted for the view template
 */
export default function resendEmailPresenter(email) {
  return {
    email: formatEmail(email),
    pageTitle: 'Ask for another email'
  }
}
