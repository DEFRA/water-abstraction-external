/**
 * Orchestrates fetching and presenting the data for the '/users/change-password/{sessionId}/new-password' page
 *
 * @module ViewNewPasswordService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import NewPasswordPresenter from '../../../presenters/users/change-password/new-password.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '/users/change-password/{sessionId}/new-password' page
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewNewPasswordService(sessionId) {
  await FetchSessionDal(sessionId)

  const pageData = NewPasswordPresenter()

  return {
    ...pageData
  }
}
