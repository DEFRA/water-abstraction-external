/**
 * Orchestrates validating the data for the '/users/change-password/{sessionId}/new-password' page
 *
 * @module SubmitNewPasswordService
 */

import Boom from 'water-abstraction-engine/wrappers/boom.wrapper.js'
import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import NewPasswordPresenter from '../../../presenters/users/change-password/new-password.presenter.js'
import PasswordValidator from '../../../validators/password.validator.js'
import UpdateUserPasswordDal from '../../../dal/users/update-user-password.dal.js'

/**
 * Orchestrates validating the data for the '/users/change-password/{sessionId}/new-password' page
 *
 * If the user has not confirmed their current password a 404 is thrown.
 *
 * If valid, the new password is saved against the signed in user's account. `passwordConfirmed` is then cleared in the
 * session, so the user has to confirm their password again before they can make another change.
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 * @param {object} auth - The auth object taken from `request.auth` containing user details
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitNewPasswordService(sessionId, payload, auth) {
  const session = await FetchSessionDal(sessionId)

  if (!session.passwordConfirmed) {
    throw Boom.notFound('Current password not confirmed')
  }

  const validationResult = _validate(payload)

  if (!validationResult) {
    const { id: userId } = auth.credentials.user

    await UpdateUserPasswordDal(userId, payload.password)
    await _save(session)

    return {}
  }

  const pageData = NewPasswordPresenter(payload?.confirmPassword, payload?.password)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _save(session) {
  session.passwordConfirmed = false

  return session.$update()
}

function _validate(payload) {
  const validationResult = PasswordValidator(payload)

  return formatValidationResult(validationResult)
}
