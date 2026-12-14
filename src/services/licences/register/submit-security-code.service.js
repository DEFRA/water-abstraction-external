/**
 * Orchestrates validating the data for the '/licences/register/security-code' page
 *
 * @module SubmitSecurityCodeService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import FetchUserVerificationService from './fetch-user-verification.service.js'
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
    activeNavBar: 'manage-access',
    error: validationResult,
    ...pageData
  }
}

async function _fetchUserVerification(user, securityCode) {
  if (!securityCode) {
    return null
  }

  return FetchUserVerificationService(user, securityCode)
}

function _validate(payload, userVerification) {
  const validationResult = SecurityCodeValidator(payload, userVerification)

  return formatValidationResult(validationResult)
}
