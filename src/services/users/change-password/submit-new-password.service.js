/**
 * Orchestrates validating the data for the '' page
 *
 * @module SubmitNewPasswordService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import CheckPasswordConfirmedService from './check-password-confirmed.service.js'
import NewPasswordPresenter from '../../../presenters/users/change-password/new-password.presenter.js'
import NewPasswordValidator from '../../../validators/users/change-password/new-password.validator.js'

/**
 * Orchestrates validating the data for the '' page
 *
 * If the user has not confirmed their current password in the last 10 minutes, they are sent back to the current
 * password page.
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The redirect URL, or the data formatted for the view template with errors
 */
export default async function submitNewPasswordService(sessionId, payload) {
  const session = await FetchSessionDal(sessionId)

  const validationResult = _validate(payload)

  if (!CheckPasswordConfirmedService(session)) {
    return {
      redirectUrl: `/ext/users/change-password/${sessionId}/current-password`
    }
  } else if (!validationResult) {
    await _save(session, payload)

    return {
      redirectUrl: '/ext/users/change-password/success'
    }
  } else {
    const pageData = NewPasswordPresenter(session)

    return {
      error: validationResult,
      ...pageData
    }
  }
}

async function _save(session, payload) {
  return session.$update()
}

function _validate(payload) {
  const validationResult = NewPasswordValidator(payload)

  return formatValidationResult(validationResult)
}
