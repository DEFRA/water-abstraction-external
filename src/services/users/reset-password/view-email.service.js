/**
 * Orchestrates presenting the data for the '/users/reset-password/email' page
 *
 * @module ViewEmailService
 */

import { readFlashNotification } from 'water-abstraction-engine/lib/general.lib.js'

import EmailPresenter from '../../../presenters/users/reset-password/email.presenter.js'

/**
 * Orchestrates presenting the data for the '/users/reset-password/email' page
 *
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewEmailService(yar) {
  const notification = readFlashNotification(yar)

  const pageData = EmailPresenter()

  return {
    notification,
    ...pageData
  }
}
