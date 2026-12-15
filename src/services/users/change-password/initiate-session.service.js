/**
 * Initiates the session record used for changing a user's password
 * @module InitiateSessionService
 */

import CreateSessionDal from 'water-abstraction-engine/dal/create-session.dal.js'

/**
 * Initiates the session record used for changing a user's password
 *
 * During the change password journey we temporarily store the data in a `SessionModel` instance. It is expected that
 * on each page of the journey the GET will fetch the session record and use it to populate the view. When the page is
 * submitted the session record will be updated with the next piece of data.
 *
 * @returns {Promise<module:SessionModel>} the newly created session record
 */
export default async function initiateSessionService() {
  return CreateSessionDal()
}
