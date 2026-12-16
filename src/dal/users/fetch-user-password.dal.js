/**
 * Fetch the hashed password of an external user
 * @module FetchUserPasswordDal
 */

import UserModel from 'water-abstraction-engine/models/user.model.js'

/**
 * Fetch the hashed password of an external user
 *
 * @param {string} userId - The UUID of the user
 *
 * @returns {Promise<object|undefined>} the ID and hashed password of the matching user, or undefined if none exists
 */
export default async function fetchUserPasswordDal(userId) {
  return UserModel.query()
    .select(['id', 'password'])
    .where('id', userId)
    .where('application', 'water_vml')
    .limit(1)
    .first()
}
