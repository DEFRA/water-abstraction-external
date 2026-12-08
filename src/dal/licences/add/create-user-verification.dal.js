/**
 * Creates the user verification for the licence being added, along with its security code
 * @module CreateUserVerificationDal
 */

import UserVerificationDocumentModel from 'water-abstraction-engine/models/user-verification-document.model.js'
import UserVerificationModel from 'water-abstraction-engine/models/user-verification.model.js'
import { generateUUID, timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Creates the user verification for the licence being added, along with its security code
 *
 * The verification and the link to the licence's document header are created in one transaction so we never leave a
 * verification without its licence.
 *
 * @param {string} userId - The UUID of the user adding the licence
 * @param {string} licenceDocumentHeaderId - The UUID of the licence's document header
 * @param {string} verificationCode - The security code sent to the user in the letter
 *
 * @returns {Promise<object>} The created user verification
 */
export default async function createUserVerificationDal(userId, licenceDocumentHeaderId, verificationCode) {
  return UserVerificationModel.transaction(async (trx) => {
    const userVerification = await UserVerificationModel.query(trx).insert({
      createdAt: timestampForPostgres(),
      id: generateUUID(),
      userId,
      verificationCode,
      verificationMethod: 'post'
    })

    await UserVerificationDocumentModel.query(trx).insert({
      licenceDocumentHeaderId,
      userVerificationId: userVerification.id
    })

    return userVerification
  })
}
