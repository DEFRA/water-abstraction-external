/**
 * Orchestrates validating the data for the '/licences/register/security-code' page
 *
 * @module SubmitSecurityCodeService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import SecurityCodePresenter from '../../../presenters/licences/register/security-code.presenter.js'
import SecurityCodeValidator from '../../../validators/licences/register/security-code.validator.js'

/**
 * Orchestrates validating the data for the '/licences/register/security-code' page
 *
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitSecurityCodeService(payload) {
  const validationResult = _validate(payload)

  if (!validationResult) {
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
