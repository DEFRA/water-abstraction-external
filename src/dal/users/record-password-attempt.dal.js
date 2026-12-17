/**
 * Record an attempt by a user to confirm their password today
 * @module RecordPasswordAttemptDal
 */

import UserReauthenticationModel from 'water-abstraction-engine/models/user-reauthentication.model.js'
import { generateUUID } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Record an attempt by a user to confirm their password today
 *
 * There is one record per user, per day. The first attempt of the day creates the record with `attempts` set to 0, and
 * each one after that adds 1. This matches legacy, which shares the record with us.
 *
 * @param {number} userId - The user ID (integer not UUID) of the user
 *
 * @returns {Promise<number>} the number of attempts recorded for the user today
 */
export default async function recordPasswordAttemptDal(userId) {
  const { attempts } = await UserReauthenticationModel.query()
    .insert({
      attempts: 0,
      id: generateUUID(),
      referenceDate: UserReauthenticationModel.raw('CURRENT_DATE'),
      userId
    })
    .onConflict(['userId', 'referenceDate'])
    .merge({
      attempts: UserReauthenticationModel.raw('user_reauthentications.attempts + 1'),
      updatedAt: UserReauthenticationModel.raw('NOW()')
    })
    .returning('attempts')

  return attempts
}
