/**
 * Orchestrates validating the data for the '/licences/add/{sessionId}/fao' page
 *
 * @module SubmitFaoService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'
import { flashNotification } from 'water-abstraction-engine/lib/general.lib.js'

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
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitFaoService(sessionId, payload, yar) {
  const session = await FetchSessionDal(sessionId)

  const validationResult = _validate(payload)

  if (!validationResult) {
    _notification(session, payload, yar)

    await _save(session, payload)

    return {
      redirectUrl: `/ext/licences/add/${sessionId}/check`
    }
  }

  session.fao = payload.fao ?? null

  const pageData = FaoPresenter(session)

  return {
    activeNavBar: 'manage-access',
    error: validationResult,
    ...pageData
  }
}

/**
 * When we first come through this page, session won't have an FAO property and because the field is optional, payload
 * may not have one either. When the property does not exist it will be `undefined`.
 *
 * If the user clicks 'Change' on the /check page, this time the session _will_ have an FAO property and if it was left
 * blank, then it will be `null`. And if they again leave the field blank `payload.fao` won't exist so will be
 * undefined.
 *
 * The issue is, left as `session?.fao !== payload?.fao`, it will keep thinking a change has been made, when it hasn't
 * because it is comparing `null !== undefined`.
 *
 * So, we normalize both values to `null` before comparing them to accurately detect changes.
 *
 * We only notify if the check page has been visited. Before then, the user is still entering their answers for the first
 * time and has not 'changed' anything.
 *
 * @private
 */
function _notification(session, payload, yar) {
  const sessionFao = session.fao ?? null
  const payloadFao = payload.fao ?? null

  if (session.checkPageVisited && sessionFao !== payloadFao) {
    flashNotification(yar, 'Updated', 'Marked for the attention of updated')
  }
}

async function _save(session, payload) {
  session.fao = payload.fao ?? null

  return session.$update()
}

function _validate(payload) {
  const validationResult = FaoValidator(payload)

  return formatValidationResult(validationResult)
}
