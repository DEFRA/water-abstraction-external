/**
 * Formats data for the '/users/change-email/{sessionId}/new-email' page
 * @module NewEmailPresenter
 */

import { formatEmail } from 'water-abstraction-engine/presenters/base.presenter.js'

/**
 * Formats data for the '/users/change-email/{sessionId}/new-email' page
 *
 * @param {string} [confirmEmail] - The submitted confirm email address, if any
 * @param {string} [email] - The submitted email address, if any
 *
 * @returns {object} The data formatted for the view template
 */
export default function newEmailPresenter(confirmEmail, email) {
  return {
    backLink: {
      href: '/account',
      text: 'Back'
    },
    confirmEmail: formatEmail(confirmEmail),
    email: formatEmail(email),
    pageTitle: 'Change your email address'
  }
}
