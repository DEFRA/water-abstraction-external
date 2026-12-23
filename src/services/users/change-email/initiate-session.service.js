/**
 * Initiates the session record used for changing a user's email address
 * @module InitiateSessionService
 */

import CreateSessionDal from 'water-abstraction-engine/dal/create-session.dal.js'

/**
 * Initiates the session record used for changing a user's email address
 *
 * @returns {Promise<module:SessionModel>} the newly created session record
 */
export default async function initiateSessionService() {
  const session = await CreateSessionDal()

  await _addRedirectUrl(session)

  return session
}

async function _addRedirectUrl(session) {
  session.redirectUrl = `/ext/users/change-email/${session.id}/new-email`

  return session.$update()
}
