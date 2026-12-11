/**
 * Orchestrates validating the data for the '/licences/register/security-code' page
 *
 * @module SubmitSecurityCodeService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import FetchLegacyUserVerificationDal from '../../../dal/licences/register/fetch-legacy-user-verification.dal.js'
import SecurityCodePresenter from '../../../presenters/licences/register/security-code.presenter.js'
import SecurityCodeValidator from '../../../validators/licences/register/security-code.validator.js'

/**
 * Orchestrates validating the data for the '/licences/register/security-code' page
 *
 * @param {object} payload - The submitted form data
 * @param {object} auth - The auth object taken from `request.auth` containing user details
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitSecurityCodeService(payload, auth) {
  const validationResult = _validate(payload)

  if (!validationResult) {
    const { licenceEntityId } = auth.credentials.user

    await FetchLegacyUserVerificationDal(licenceEntityId, payload.securityCode)

    return {}
  }

  const pageData = SecurityCodePresenter(payload.securityCode)

  return {
    error: validationResult,
    ...pageData
  }
}

function _validate(payload) {
  const validationResult = SecurityCodeValidator(payload)

  return formatValidationResult(validationResult)
}
