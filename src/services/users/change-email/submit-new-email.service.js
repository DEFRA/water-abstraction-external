/**
 * Orchestrates validating the data for the '/users/change-email/{sessionId}/new-email' page
 *
 * @module SubmitNewEmailService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatEmail, formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import NewEmailPresenter from '../../../presenters/users/change-email/new-email.presenter.js'
import NewEmailValidator from '../../../validators/users/change-email/new-email.validator.js'

/**
 * Orchestrates validating the data for the '/users/change-email/{sessionId}/new-email' page
 *
 * If valid, the new email address is saved in the session.
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 * @param {object} auth - The auth object taken from `request.auth` containing user details
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitNewEmailService(sessionId, payload, auth) {
  const session = await FetchSessionDal(sessionId)

  const validationResult = _validate(payload, auth.credentials.user.username)

  if (!validationResult) {
    await _save(session, payload)

    return {}
  }

  const pageData = NewEmailPresenter(payload.confirmEmail, payload.email)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _save(session, payload) {
  session.newEmail = formatEmail(payload.email)

  return session.$update()
}

function _validate(payload, currentEmail) {
  const validationResult = NewEmailValidator(payload, currentEmail)

  return formatValidationResult(validationResult)
}
