/**
 * Orchestrates validating the data for the '/users/change-password/{sessionId}/current-password' page
 *
 * @module SubmitCurrentPasswordService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import CurrentPasswordPresenter from '../../../presenters/users/change-password/current-password.presenter.js'
import CurrentPasswordValidator from '../../../validators/users/change-password/current-password.validator.js'
import RecordBadLoginService from '../record-bad-login.service.js'
import ResetBadLoginsDal from '../../../dal/users/reset-bad-logins.dal.js'
import VerifyPasswordService from '../verify-password.service.js'

/**
 * Orchestrates validating the data for the '/users/change-password/{sessionId}/current-password' page
 *
 * The submitted password is compared against the hashed password saved against the user's account. When it matches,
 * the user's bad logins are reset, `passwordConfirmed` is set in the session and they continue to the new password page.
 *
 * When it does not match, a bad login is recorded against the user using `RecordBadLoginService`. This is the same
 * counter legacy uses when signing in. If it locks the account the user is signed out. Otherwise the validation errors
 * are returned.
 *
 * We have changed some legacy behaviour:
 *
 * - Legacy limited confirm password attempts to 10 a day and kept the user signed in. We lock the account instead
 * - A blank password, or one that could not be valid, counts as a bad login. Legacy did not count them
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

  if (!validationResult) {
    await ResetBadLoginsDal(user.id)
    await _save(session)

    return { redirectUrl: `/ext/users/change-password/${sessionId}/new-password` }
  }

  const locked = await RecordBadLoginService(user.id, user.username)

  if (locked) {
    return { redirectUrl: '/signout' }
  }

  const pageData = CurrentPasswordPresenter(session)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _save(session) {
  session.passwordConfirmed = true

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
