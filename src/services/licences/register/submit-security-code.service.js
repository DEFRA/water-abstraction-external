/**
 * Orchestrates validating the data for the '/licences/register/security-code' page
 *
 * @module SubmitSecurityCodeService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import FetchLegacyUserVerificationDal from '../../../dal/licences/register/fetch-legacy-user-verification.dal.js'
import SecurityCodePresenter from '../../../presenters/licences/register/security-code.presenter.js'
import SecurityCodeValidator from '../../../validators/licences/register/security-code.validator.js'
import VerifyLegacyUserVerificationDal from '../../../dal/licences/register/verify-legacy-user-verification.dal.js'

/**
 * Orchestrates validating the data for the '/licences/register/security-code' page
 *
 * @param {object} payload - The submitted form data
 * @param {object} auth - The auth object taken from `request.auth` containing user details
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitSecurityCodeService(payload, auth) {
  const { licenceEntityId } = auth.credentials.user

  const userVerification = await _fetchUserVerification(licenceEntityId, payload.securityCode)

  const validationResult = _validate(payload, userVerification)

  if (!validationResult) {
    await VerifyLegacyUserVerificationDal(userVerification.id, userVerification.companyEntityId)

    return {}
  }

  const pageData = SecurityCodePresenter(payload.securityCode)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _fetchUserVerification(licenceEntityId, securityCode) {
  if (!securityCode) {
    return null
  }

  return FetchLegacyUserVerificationDal(licenceEntityId, securityCode)
}

function _validate(payload, userVerification) {
  const validationResult = SecurityCodeValidator(payload, userVerification)

  return formatValidationResult(validationResult)
}
