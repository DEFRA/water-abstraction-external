/**
 * Orchestrates validating the data for the '/users/reset-password' page
 *
 * @module SubmitResetPasswordService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import EmailValidator from '../../../validators/email.validator.js'
import ResetPasswordPresenter from '../../../presenters/users/reset-password.presenter.js'

/**
 * Orchestrates validating the data for the '/users/reset-password' page
 *
 * If valid, the user is redirected to the check email page.
 *
 * If invalid, the page data is returned with the validation errors.
 *
 * @param {object} payload - The submitted form data
 *
 * @returns {object} The redirect URL, or the data formatted for the view template with errors
 */
export default function submitResetPasswordService(payload) {
  const validationResult = _validate(payload)

  if (!validationResult) {
    return {
      redirectUrl: '/ext/users/reset-password/check-email'
    }
  }

  const pageData = ResetPasswordPresenter(payload.email)

  return {
    error: validationResult,
    ...pageData
  }
}

function _validate(payload) {
  const validationResult = EmailValidator(payload)

  return formatValidationResult(validationResult)
}
