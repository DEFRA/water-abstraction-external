/**
 * Orchestrates fetching and presenting the data for the '/licences/add/{sessionId}/fao' page
 *
 * @module ViewFaoService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import FaoPresenter from '../../../presenters/licences/add/fao.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '/licences/add/{sessionId}/fao' page
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewFaoService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  const pageData = FaoPresenter(session)

  return {
    activeNavBar: 'manage-access',
    ...pageData
  }
}
