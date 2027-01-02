/**
 * Set a new password for the external user with the given ID
 * @module UpdateUserPasswordDal
 */

import UserModel from 'water-abstraction-engine/models/user.model.js'
import { timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Set a new password for the external user with the given ID
 *
 * The password is hashed before it is saved. As legacy does, only the password is updated.
 *
 * @param {string} userId - The UUID of the user
 * @param {string} password - The new password, in plain text
 */
export default async function updateUserPasswordDal(userId, password) {
  await UserModel.query()
    .patch({ password: UserModel.generateHashedPassword(password), updatedAt: timestampForPostgres() })
    .where('id', userId)
    .where('application', 'water_vml')
}
