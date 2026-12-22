/**
 * Lock the account of the external user with the given ID
 * @module LockUserDal
 */

import UserModel from 'water-abstraction-engine/models/user.model.js'
import { generateUUID, timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Lock the account of the external user with the given ID
 *
 * As legacy does when a user has too many bad logins, the password is set to 'VOID' so that no password can match it,
 * and a new reset GUID is set so the user can reset their password. We also set `resetGuidCreatedAt`, as
 * `UpdateResetGuidDal` does, so the reset link expiry starts from now.
 *
 * @param {string} userId - The UUID of the user
 *
 * @returns {Promise<string>} the new reset GUID
 */
export default async function lockUserDal(userId) {
  const resetGuid = generateUUID()
  const timestamp = timestampForPostgres()

  await UserModel.query()
    .patch({
      password: 'VOID',
      resetGuid,
      resetGuidCreatedAt: timestamp,
      updatedAt: timestamp
    })
    .where('id', userId)
    .where('application', 'water_vml')

  return resetGuid
}
