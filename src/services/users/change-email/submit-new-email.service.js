/**
 * Orchestrates validating the data for the '/users/change-email/{sessionId}/new-email' page
 *
 * @module SubmitNewEmailService
 */

import Boom from 'water-abstraction-engine/wrappers/boom.wrapper.js'
import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import NewEmailPresenter from '../../../presenters/users/change-email/new-email.presenter.js'
import NewEmailValidator from '../../../validators/users/change-email/new-email.validator.js'

/**
 * Orchestrates validating the data for the '/users/change-email/{sessionId}/new-email' page
 *
 * If the user has not confirmed their current password a 404 is thrown.
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitNewEmailService(sessionId, payload) {
  const session = await FetchSessionDal(sessionId)

  if (!session.passwordConfirmed) {
    throw Boom.notFound('Current password not confirmed')
  }

  const validationResult = _validate(payload)

  if (!validationResult) {
    await _save(session, payload)

    return {}
  }

  const pageData = NewEmailPresenter(session)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _save(session, payload) {
  return session.$update()
}

function _validate(payload) {
  const validationResult = NewEmailValidator(payload)

  return formatValidationResult(validationResult)
}
