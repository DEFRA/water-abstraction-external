/**
 * Orchestrates validating the data for the '/licences/register/security-code' page
 *
 * @module SubmitSecurityCodeService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import FindUserVerificationService from './find-user-verification.service.js'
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

  return FindUserVerificationService(user, securityCode)
}

/**
 * Ideally, we validate that a security code has been entered and is at least 5 characters before bothering to query the
 * DB. That would just leave confirming it matches a record linked to the user.
 *
 * But because of security, we don't want to reveal whether a security code is missing or incorrect. Therefore, we
 * return the same message regardless of the issue. Because of this, it is much simpler to 'code' if we keep all the
 * validation logic together, which necessitates querying the DB even if the security code is missing or too short/long.
 *
 * @private
 */
function _validate(payload, userVerification) {
  const validationResult = SecurityCodeValidator(payload, userVerification)

  return formatValidationResult(validationResult)
}
