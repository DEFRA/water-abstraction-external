/**
 * Orchestrates fetching and presenting the data for the '/users/current-password/{sessionId}' page
 *
 * @module ViewCurrentPasswordService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import CurrentPasswordPresenter from '../../presenters/users/current-password.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '/users/current-password/{sessionId}' page
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewCurrentPasswordService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  const pageData = CurrentPasswordPresenter(session)

  return {
    ...pageData
  }
}
