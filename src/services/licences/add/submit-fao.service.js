/**
 * Orchestrates validating the data for the '/licences/add/{sessionId}/fao' page
 *
 * @module SubmitFaoService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import FaoPresenter from '../../../presenters/licences/add/fao.presenter.js'
import FaoValidator from '../../../validators/licences/add/fao.validator.js'

/**
 * Orchestrates validating the data for the '/licences/add/{sessionId}/fao' page
 *
 * The legacy service uppercased the name or department before sending the security code letter. We have chosen not to,
 * so it is saved as entered.
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitFaoService(sessionId, payload) {
  const session = await FetchSessionDal(sessionId)

  const fao = payload.fao?.trim()

  const validationResult = _validate({ fao })

  if (!validationResult) {
    await _save(session, fao)

    return {
      redirectUrl: `/ext/licences/add/${sessionId}/check`
    }
  }

  session.fao = payload.fao ?? null

  const pageData = FaoPresenter(session)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _save(session, fao) {
  session.fao = fao || null

  return session.$update()
}

function _validate(payload) {
  const validationResult = FaoValidator(payload)

  return formatValidationResult(validationResult)
}
