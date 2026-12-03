/**
 * Orchestrates validating the data for the '/users/reset-password' page
 *
 * @module SubmitResetPasswordService
 */

import { formatEmail, formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import EmailValidator from '../../../validators/email.validator.js'
import ResetPasswordPresenter from '../../../presenters/users/reset-password.presenter.js'
import ResetPasswordService from './reset-password.service.js'

/**
 * Orchestrates validating the data for the '/users/reset-password' page
 *
 * If valid, the reset password email is sent if an account exists. Either way the user is redirected to the check email
 * page, so we do not reveal whether an account exists.
 *
 * If invalid, the page data is returned with the validation errors.
 *
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The redirect URL, or the data formatted for the view template with errors
 */
export default async function submitResetPasswordService(payload) {
  const validationResult = _validate(payload)

  if (!validationResult) {
    const email = formatEmail(payload.email)

    await ResetPasswordService(email)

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
