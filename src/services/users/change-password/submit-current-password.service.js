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

const MAX_ATTEMPTS = 10

/**
 * Orchestrates validating the data for the '/users/change-password/{sessionId}/current-password' page
 *
 * The submitted password is compared against the hashed password saved against the user's account and validated. Each
 * submission is then recorded as an attempt.
 *
 * Once the user has gone over the maximum number of attempts for the day they are locked out, whatever the result of the
 * validation. Otherwise the validation errors are returned, or the attempts are reset when the password matches.
 *
 * We have changed some legacy behaviour:
 *
 * - Every submission counts as an attempt. Legacy did not count a password that was blank or could not be valid
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 * @param {object} auth - The auth object taken from `request.auth` containing user details
 *
 * @returns {Promise<object>} The redirect URL, or the data formatted for the view template with errors
 */
export default async function submitCurrentPasswordService(sessionId, payload, auth) {
  const session = await FetchSessionDal(sessionId)

  const { user } = auth.credentials

  const validationResult = await _validate(payload, user.id)

  const { attempts } = await RecordPasswordAttemptDal(user.userId)

  if (attempts > MAX_ATTEMPTS) {
    return { redirectUrl: '/ext/users/change-password/locked' }
  }

  if (!validationResult) {
    await ResetPasswordAttemptsDal(user.userId)
    await _save(session, payload)

    return { redirectUrl: `/ext/users/change-password/${sessionId}/new-password` }
  }

  const pageData = CurrentPasswordPresenter(session)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _save(session, payload) {
  return session.$update()
}

async function _validate(payload, userId) {
  let passwordMatches = false

  if (payload.password) {
    passwordMatches = await VerifyPasswordService(userId, payload.password)
  }

  const validationResult = CurrentPasswordValidator(payload, passwordMatches)

  return formatValidationResult(validationResult)
}
