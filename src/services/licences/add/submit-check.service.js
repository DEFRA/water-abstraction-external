/**
 * Orchestrates validating the data for the '' page
 *
 * @module SubmitCheckService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

/**
 * Orchestrates validating the data for the '' page
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitCheckService(sessionId) {
  await FetchSessionDal(sessionId)

  return {}
}
