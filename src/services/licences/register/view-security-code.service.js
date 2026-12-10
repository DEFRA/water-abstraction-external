/**
 * Orchestrates fetching and presenting the data for the '' page
 *
 * @module ViewSecurityCodeService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import SecurityCodePresenter from '../../../presenters/licences/register/security-code.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '' page
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewSecurityCodeService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  const pageData = SecurityCodePresenter(session)

  return {
    ...pageData
  }
}
