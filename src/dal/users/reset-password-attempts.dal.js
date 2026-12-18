/**
 * Reset the number of attempts a user has made to confirm their password today
 * @module ResetPasswordAttemptsDal
 */

import UserReauthenticationModel from 'water-abstraction-engine/models/user-reauthentication.model.js'

/**
 * Reset the number of attempts a user has made to confirm their password today
 *
 * As legacy does, only today's record is reset.
 *
 * @param {number} userId - The user ID (integer not UUID) of the user
 */
export default async function resetPasswordAttemptsDal(userId) {
  await UserReauthenticationModel.query()
    .patch({ attempts: 0, updatedAt: UserReauthenticationModel.raw('NOW()') })
    .where('userId', userId)
    .where('referenceDate', UserReauthenticationModel.raw('CURRENT_DATE'))
}
