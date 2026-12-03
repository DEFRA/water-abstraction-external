/**
 * Orchestrates fetching and presenting the data for the '/users/reset-password/{sessionId}/change-password' page
 * @module ViewChangePasswordService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import ChangePasswordPresenter from '../../../presenters/users/reset-password/change-password.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '/users/reset-password/{sessionId}/change-password' page
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewChangePasswordService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  return ChangePasswordPresenter(session)
}
