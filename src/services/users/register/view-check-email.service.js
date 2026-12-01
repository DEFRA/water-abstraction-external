/**
 * Orchestrates presenting the data for the '/users/register/check-email' page
 * @module ViewCheckEmailService
 */

import CheckEmailPresenter from '../../../presenters/users/register/check-email.presenter.js'

/**
 * Orchestrates presenting the data for the '/users/register/check-email' page
 *
 * The email address is flashed when the user submits it, so it is only shown the first time the page is viewed.
 *
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewCheckEmailService(yar) {
  const [email] = yar.flash('email')

  return CheckEmailPresenter(email)
}
