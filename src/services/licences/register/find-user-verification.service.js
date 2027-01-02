/**
 * Fetches user verifications for the given security code and finds the one for the user
 *
 * @module FindUserVerificationService
 */

import FetchUserVerificationsDal from '../../../dal/licences/register/fetch-user-verifications.dal.js'

/**
 * Fetches user verifications for the given security code and finds the one for the user
 *
 * Security codes are short and not unique, so more than one user verification can match. We use the first that belongs
 * to the user. Those with a `userId` are returned first, so they take priority over legacy ones.
 *
 * @param {object} user - The user taken from `request.auth.credentials`
 * @param {string} securityCode - The security code entered by the user
 *
 * @returns {Promise<object|undefined>} The user's matching user verification, if there is one
 */
export default async function findUserVerificationService(user, securityCode) {
  const userVerifications = await FetchUserVerificationsDal(securityCode)

  return userVerifications.find((userVerification) => {
    return _belongsToUser(userVerification, user)
  })
}

/**
 * User verifications created by this service are linked to the user by `userId`. Legacy ones have no `userId`, and are
 * instead linked to the user's licence entity.
 *
 * @private
 */
function _belongsToUser(userVerification, user) {
  if (userVerification.userId) {
    return userVerification.userId === user.id
  }

  return userVerification.licenceEntityId === user.licenceEntityId
}
