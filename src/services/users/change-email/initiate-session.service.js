/**
 * Initiates the session record used for changing a user's email address
 * @module InitiateSessionService
 */

import CreateSessionDal from 'water-abstraction-engine/dal/create-session.dal.js'

/**
 * Initiates the session record used for changing a user's email address
 *
 * During the change email journey we temporarily store the data in a `SessionModel` instance. It is expected that
 * on each page of the journey the GET will fetch the session record and use it to populate the view. When the page is
 * submitted the session record will be updated with the next piece of data.
 *
 * The user has to confirm their current password first. That page is shared with other journeys, so we save the
 * `redirectUrl` it should send the user to once their password is confirmed.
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
