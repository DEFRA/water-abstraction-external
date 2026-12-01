/**
 * Orchestrates validating the data for the '/users/register/{sessionId}/email' page
 * @module SubmitEmailService
 */

import DeleteSessionDal from 'water-abstraction-engine/dal/delete-session.dal.js'
import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatEmail, formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import CreateAccountService from './create-account.service.js'
import EmailPresenter from '../../../presenters/users/register/email.presenter.js'
import EmailValidator from '../../../validators/email.validator.js'

/**
 * Orchestrates validating the data for the '/users/register/{sessionId}/email' page
 *
 * If valid, the account is created (or the existing account holder is emailed) and the session is deleted. The email
 * address is flashed so the check email page can show it. Either way the user is redirected to the check email page,
 * so we do not reveal whether an account exists.
 *
 * If invalid, the page data is returned with the validation errors.
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} The redirect URL, or the data formatted for the view template with errors
 */
export default async function submitEmailService(sessionId, payload, yar) {
  const session = await FetchSessionDal(sessionId)

  const validationResult = _validate(payload)

  if (!validationResult) {
    const email = formatEmail(payload.email)

    await CreateAccountService(email)

    await DeleteSessionDal(sessionId)

    yar.flash('email', email)

    return {
      redirectUrl: '/ext/users/register/check-email'
    }
  }

  session.email = payload.email

  const pageData = EmailPresenter(session)

  return {
    error: validationResult,
    ...pageData
  }
}

function _validate(payload) {
  const validationResult = EmailValidator(payload)

  return formatValidationResult(validationResult)
}
