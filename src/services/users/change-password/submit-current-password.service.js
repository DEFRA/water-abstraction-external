/**
 * Orchestrates validating the data for the '/users/change-password/{sessionId}/current-password' page
 *
 * @module SubmitCurrentPasswordService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import CurrentPasswordPresenter from '../../../presenters/users/change-password/current-password.presenter.js'
import CurrentPasswordValidator from '../../../validators/users/change-password/current-password.validator.js'

/**
 * Orchestrates validating the data for the '/users/change-password/{sessionId}/current-password' page
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitCurrentPasswordService(sessionId, payload) {
  const session = await FetchSessionDal(sessionId)

  const validationResult = _validate(payload)

  if (!validationResult) {
    await _save(session, payload)

    return {}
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

function _validate(payload) {
  const validationResult = CurrentPasswordValidator(payload)

  return formatValidationResult(validationResult)
}
