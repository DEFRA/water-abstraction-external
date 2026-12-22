/**
 * Add one to the number of bad logins for the external user with the given ID
 * @module IncrementBadLoginsDal
 */

import UserModel from 'water-abstraction-engine/models/user.model.js'
import { timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Add one to the number of bad logins for the external user with the given ID
 *
 * This is the same counter legacy uses when a user signs in with the wrong password.
 *
 * @param {string} userId - The UUID of the user
 *
 * @returns {Promise<object>} the user's `badLogins` after the increment
 */
export default async function incrementBadLoginsDal(userId) {
  return UserModel.query()
    .patch({
      badLogins: UserModel.raw('COALESCE(bad_logins, 0) + 1'),
      updatedAt: timestampForPostgres()
    })
    .findById(userId)
    .where('application', 'water_vml')
    .returning(['badLogins'])
}
