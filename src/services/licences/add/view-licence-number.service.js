/**
 * Orchestrates fetching and presenting the data for the '/licences/add/{sessionId}/licence-number' page
 *
 * @module ViewLicenceNumberService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import LicenceNumberPresenter from '../../../presenters/licences/add/licence-number.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '/licences/add/{sessionId}/licence-number' page
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewLicenceNumberService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  const pageData = LicenceNumberPresenter(session)

  return {
    activeNavBar: 'manage-access',
    ...pageData
  }
}
