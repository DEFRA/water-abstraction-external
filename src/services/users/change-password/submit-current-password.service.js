/**
 * Orchestrates validating the data for the '/users/change-password/{sessionId}/current-password' page
 *
 * @module SubmitCurrentPasswordService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import CurrentPasswordPresenter from '../../../presenters/users/change-password/current-password.presenter.js'
import CurrentPasswordValidator from '../../../validators/users/change-password/current-password.validator.js'
import VerifyPasswordService from '../verify-password.service.js'

/**
 * Orchestrates validating the data for the '/users/change-password/{sessionId}/current-password' page
 *
 * The submitted password is compared against the hashed password saved against the user's account. If it matches, the
 * time it was confirmed is saved to the session.
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 * @param {object} auth - The auth object taken from `request.auth` containing user details
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitCurrentPasswordService(sessionId, payload, auth) {
  const session = await FetchSessionDal(sessionId)

  const { id: userId } = auth.credentials.user

  const passwordMatches = payload.password ? await VerifyPasswordService(userId, payload.password) : false

  const validationResult = _validate(payload, passwordMatches)

  if (!validationResult) {
    await _save(session)

    return {}
  }

  const pageData = CurrentPasswordPresenter(session)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _save(session) {
  session.passwordConfirmedAt = new Date().toISOString()

  return session.$update()
}

function _validate(payload, passwordMatches) {
  const validationResult = CurrentPasswordValidator(payload, passwordMatches)

  return formatValidationResult(validationResult)
}
