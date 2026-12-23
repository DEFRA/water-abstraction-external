/**
 * Orchestrates fetching and presenting the data for the '/users/change-email/{sessionId}/new-email' page
 *
 * @module ViewNewEmailService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import NewEmailPresenter from '../../../presenters/users/change-email/new-email.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '/users/change-email/{sessionId}/new-email' page
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewNewEmailService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  const pageData = NewEmailPresenter(session)

  return {
    ...pageData
  }
}
