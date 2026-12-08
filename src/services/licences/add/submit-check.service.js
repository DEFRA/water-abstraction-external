/**
 * Orchestrates saving the security code when the '/licences/add/{sessionId}/check' page is submitted
 *
 * @module SubmitCheckService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import CreateUserVerificationDal from '../../../dal/licences/add/create-user-verification.dal.js'
import GenerateSecurityCodeService from './generate-security-code.service.js'

/**
 * Orchestrates saving the security code when the '/licences/add/{sessionId}/check' page is submitted
 *
 * We create a user verification for the licence being added, with a new security code. It links the user directly to
 * the licence, by its licence document header.
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} auth - The auth object taken from `request.auth` containing user details
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitCheckService(sessionId, auth) {
  const session = await FetchSessionDal(sessionId)

  const { id: userId } = auth.credentials.user

  const verificationCode = GenerateSecurityCodeService()

  await CreateUserVerificationDal(userId, session.licenceDocumentHeaderId, verificationCode)

  return {}
}
