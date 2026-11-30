/**
 * Orchestrates validating the data for the '/users/register/resend-email' page
 *
 * @module SubmitResendEmailService
 */

import { formatEmail, formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import CreateAccountService from './create-account.service.js'
import EmailValidator from '../../../validators/email.validator.js'
import ResendEmailPresenter from '../../../presenters/users/register/resend-email.presenter.js'

/**
 * Orchestrates validating the data for the '/users/register/resend-email' page
 *
 * If valid, the registration is run again for the email address, the same as the legacy service. The user is redirected
 * to the same page whichever email is sent, so we do not reveal whether an account exists.
 *
 * If invalid, the page data is returned with the validation errors.
 *
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The redirect URL, or the data formatted for the view template with errors
 */
export default async function submitResendEmailService(payload) {
  const validationResult = _validate(payload)

  if (!validationResult) {
    await CreateAccountService(formatEmail(payload.email))

    return {
      redirectUrl: '/ext/users/register/resend-email/check-email'
    }
  }

  const pageData = ResendEmailPresenter(payload.email)

  return {
    error: validationResult,
    ...pageData
  }
}

function _validate(payload) {
  const validationResult = EmailValidator(payload)

  return formatValidationResult(validationResult)
}
