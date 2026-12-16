/**
 * Verifies a password against the one saved against a user's account
 * @module VerifyPasswordService
 */

import bcryptjs from 'water-abstraction-engine/wrappers/bcryptjs.wrapper.js'

import FetchUserPasswordDal from '../../dal/users/fetch-user-password.dal.js'

/**
 * Verifies a password against the one saved against a user's account
 *
 * The password is compared against the user's hashed password using bcrypt.
 *
 * @param {string} userId - The UUID of the user
 * @param {string} password - The password to verify
 *
 * @returns {Promise<boolean>} true if the password matches the one saved against the user's account, else false
 */
export default async function verifyPasswordService(userId, password) {
  const user = await FetchUserPasswordDal(userId)

  if (!user) {
    return false
  }

  return bcryptjs.compare(password, user.password)
}
