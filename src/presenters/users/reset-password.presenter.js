/**
 * Formats data for the '/users/reset-password' page
 * @module ResetPasswordPresenter
 */

import { formatEmail } from 'water-abstraction-engine/presenters/base.presenter.js'

/**
 * Formats data for the '/users/reset-password' page
 *
 * @param {string} [email] - The email address entered by the user, if any
 *
 * @returns {object} The data formatted for the view template
 */
export default function resetPasswordPresenter(email) {
  return {
    email: formatEmail(email),
    pageTitle: 'Reset your password'
  }
}
