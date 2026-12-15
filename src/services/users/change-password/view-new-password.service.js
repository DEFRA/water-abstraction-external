/**
 * Orchestrates fetching and presenting the data for the '' page
 *
 * @module ViewNewPasswordService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import NewPasswordPresenter from '../../../presenters/users/change-password/new-password.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '' page
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewNewPasswordService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  const pageData = NewPasswordPresenter(session)

  return {
    ...pageData
  }
}
