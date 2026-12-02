/**
 * Orchestrates fetching and presenting the data for the '/users/register/{sessionId}/email' page
 * @module ViewEmailService
 */

import { readFlashNotification } from 'water-abstraction-engine/lib/general.lib.js'

import EmailPresenter from '../../../presenters/users/register/email.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '/users/register/{sessionId}/email' page
 *
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewEmailService(yar) {
  const notification = readFlashNotification(yar)

  const pageData = EmailPresenter()

  return {
    notification,
    ...pageData
  }
}
