/**
 * Fetches the outstanding user verifications for the given security code
 * @module FetchUserVerificationsDal
 */

import UserVerificationModel from 'water-abstraction-engine/models/user-verification.model.js'

/**
 * Fetches the outstanding user verifications for the given security code
 *
 * Security codes are short and not unique, so more than one user verification can match. The caller is responsible
 * for finding the one that belongs to the user.
 *
 * User verifications created by this service have a `userId`. Legacy ones do not, and are instead linked to the user's
 * licence entity. We return those with a `userId` first.
 *
 * @param {string} verificationCode - The security code entered by the user
 *
 * @returns {Promise<object[]>} The matching user verifications
 */
export default async function fetchUserVerificationsDal(verificationCode) {
  return UserVerificationModel.query()
    .select(['companyEntityId', 'id', 'licenceEntityId', 'userId'])
    .where('verificationCode', verificationCode)
    .whereNull('verifiedAt')
    .orderByRaw('user_id IS NULL')
}
