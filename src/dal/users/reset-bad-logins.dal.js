/**
 * Reset the number of bad logins for the external user with the given ID
 * @module ResetBadLoginsDal
 */

import UserModel from 'water-abstraction-engine/models/user.model.js'
import { timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Reset the number of bad logins for the external user with the given ID
 *
 * @param {string} userId - The UUID of the user
 */
export default async function resetBadLoginsDal(userId) {
  await UserModel.query()
    .patch({ badLogins: 0, updatedAt: timestampForPostgres() })
    .where('id', userId)
    .where('application', 'water_vml')
}
