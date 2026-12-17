/**
 * Orchestrates validating the data for the '/users/change-password/{sessionId}/current-password' page
 *
 * @module SubmitCurrentPasswordService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import CurrentPasswordPresenter from '../../../presenters/users/change-password/current-password.presenter.js'
import CurrentPasswordValidator from '../../../validators/users/change-password/current-password.validator.js'
import RecordPasswordAttemptDal from '../../../dal/users/record-password-attempt.dal.js'
import ResetPasswordAttemptsDal from '../../../dal/users/reset-password-attempts.dal.js'
import VerifyPasswordService from '../verify-password.service.js'

/**
 * Orchestrates validating the data for the '/users/change-password/{sessionId}/current-password' page
 *
 * The submitted password is compared against the hashed password saved against the user's account. Each comparison is
 * recorded as an attempt. As legacy does, a password that could not be valid is rejected without counting as one, and the
 * attempts are reset when the password matches.
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 * @param {object} auth - The auth object taken from `request.auth` containing user details
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitCurrentPasswordService(sessionId, payload, auth) {
  const session = await FetchSessionDal(sessionId)

  const passwordMatches = await _passwordMatches(payload, auth.credentials.user)

  const validationResult = _validate(payload, passwordMatches)

  if (!validationResult) {
    await ResetPasswordAttemptsDal(auth.credentials.user.userId)

    await _save(session, payload)

    return {}
  }

  const pageData = CurrentPasswordPresenter(session)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _passwordMatches(payload, user) {
  const invalidPassword = _validate(payload, true)

  if (invalidPassword) {
    return false
  }

  await RecordPasswordAttemptDal(user.userId)

  return VerifyPasswordService(user.id, payload.password)
}

async function _save(session, payload) {
  return session.$update()
}

function _validate(payload, passwordMatches) {
  const validationResult = CurrentPasswordValidator(payload, passwordMatches)

  return formatValidationResult(validationResult)
}
