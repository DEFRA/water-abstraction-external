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
 * @param {object} user - The `user` property of the auth object taken from `request.auth` containing user details
 * @param {string} licenceDocumentHeaderId - The UUID of the licence's document header
 * @param {string} verificationCode - The security code sent to the user in the letter
 *
 * @returns {Promise<object>} The created user verification
 */
export default async function createUserVerificationDal(user, licenceDocumentHeaderId, verificationCode) {
  const { id: userId, licenceEntityId } = user

  return UserVerificationModel.transaction(async (trx) => {
    const userVerification = await UserVerificationModel.query(trx).insert({
      createdAt: timestampForPostgres(),
      id: generateUUID(),
      licenceEntityId,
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
