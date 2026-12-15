/**
 * Orchestrates validating the data for the '' page
 *
 * @module SubmitNewPasswordService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import NewPasswordPresenter from '../../../presenters/users/change-password/new-password.presenter.js'
import NewPasswordValidator from '../../../validators/users/change-password/new-password.validator.js'

/**
 * Orchestrates validating the data for the '' page
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitNewPasswordService(sessionId, payload) {
  const session = await FetchSessionDal(sessionId)

  const validationResult = _validate(payload)

  if (!validationResult) {
    await _save(session, payload)

    return {}
  }

  const pageData = NewPasswordPresenter(session)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _save(session, payload) {
  return session.$update()
}

function _validate(payload) {
  const validationResult = NewPasswordValidator(payload)

  return formatValidationResult(validationResult)
}
