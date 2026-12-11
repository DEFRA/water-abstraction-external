/**
 * Orchestrates validating the data for the '/licences/register/security-code' page
 *
 * @module SubmitSecurityCodeService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import FetchUserVerificationsDal from '../../../dal/licences/register/fetch-user-verifications.dal.js'
import SecurityCodePresenter from '../../../presenters/licences/register/security-code.presenter.js'
import SecurityCodeValidator from '../../../validators/licences/register/security-code.validator.js'
import VerifyUserVerificationDal from '../../../dal/licences/register/verify-user-verification.dal.js'

/**
 * Orchestrates validating the data for the '/licences/register/security-code' page
 *
 * @param {object} payload - The submitted form data
 * @param {object} auth - The auth object taken from `request.auth` containing user details
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitSecurityCodeService(payload, auth) {
  const userVerification = await _fetchUserVerification(auth.credentials.user, payload.securityCode)

  const validationResult = _validate(payload, userVerification)

  if (!validationResult) {
    await VerifyUserVerificationDal(userVerification.id, userVerification.companyEntityId)

    return {}
  }

  const pageData = SecurityCodePresenter(payload.securityCode)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _fetchUserVerification(user, securityCode) {
  if (!securityCode) {
    return null
  }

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

function _validate(payload, userVerification) {
  const validationResult = SecurityCodeValidator(payload, userVerification)

  return formatValidationResult(validationResult)
}
