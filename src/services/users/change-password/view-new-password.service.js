/**
 * Orchestrates fetching and presenting the data for the '' page
 *
 * @module ViewNewPasswordService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import CheckPasswordConfirmedService from './check-password-confirmed.service.js'
import NewPasswordPresenter from '../../../presenters/users/change-password/new-password.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '' page
 *
 * If the user has not confirmed their current password in the last 10 minutes, they are sent back to the current
 * password page.
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The redirect URL, or the data formatted for the view template
 */
export default async function viewNewPasswordService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  if (!CheckPasswordConfirmedService(session)) {
    return {
      redirectUrl: `/ext/users/change-password/${sessionId}/current-password`
    }
  }

  const pageData = NewPasswordPresenter(session)

  return {
    ...pageData
  }
}
