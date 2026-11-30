/**
 * Orchestrates validating the data for the '' page
 *
 * @module SubmitResendEmailService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import ResendEmailPresenter from '../../../presenters/users/register/resend-email.presenter.js'
import ResendEmailValidator from '../../../validators/users/register/resend-email.validator.js'

/**
 * Orchestrates validating the data for the '' page
 *
 * @param {object} payload - The submitted form data
 *
 * @returns {object} The data formatted for the view template
 */
export default function submitResendEmailService(payload) {
  const validationResult = _validate(payload)

  if (!validationResult) {
    return {}
  }

  const pageData = ResendEmailPresenter()

  return {
    error: validationResult,
    ...pageData
  }
}

function _validate(payload) {
  const validationResult = ResendEmailValidator(payload)

  return formatValidationResult(validationResult)
}
