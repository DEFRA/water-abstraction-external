/**
 * Orchestrates validating the data for the '' page
 *
 * @module SubmitSecurityCodeService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import SecurityCodePresenter from '../../../presenters/licences/register/security-code.presenter.js'
import SecurityCodeValidator from '../../../validators/licences/register/security-code.validator.js'

/**
 * Orchestrates validating the data for the '' page
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitSecurityCodeService(sessionId, payload) {
  const session = await FetchSessionDal(sessionId)

  const validationResult = _validate(payload)

  if (!validationResult) {
    await _save(session, payload)

    return {}
  }

  const pageData = SecurityCodePresenter(session)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _save(session, payload) {
  return session.$update()
}

function _validate(payload) {
  const validationResult = SecurityCodeValidator(payload)

  return formatValidationResult(validationResult)
}
