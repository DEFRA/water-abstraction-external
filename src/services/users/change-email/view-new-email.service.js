/**
 * Orchestrates fetching and presenting the data for the '/users/change-email/{sessionId}/new-email' page
 *
 * @module ViewNewEmailService
 */

import Boom from 'water-abstraction-engine/wrappers/boom.wrapper.js'
import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import NewEmailPresenter from '../../../presenters/users/change-email/new-email.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '/users/change-email/{sessionId}/new-email' page
 *
 * If the user has not confirmed their current password a 404 is thrown.
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewNewEmailService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  if (!session.passwordConfirmed) {
    throw Boom.notFound('Current password not confirmed')
  }

  const pageData = NewEmailPresenter(session)

  return {
    ...pageData
  }
}
