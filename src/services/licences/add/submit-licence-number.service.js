/**
 * Orchestrates validating the data for the '/licences/add/{sessionId}/licence-number' page
 *
 * @module SubmitLicenceNumberService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'
import { checkUrl } from 'water-abstraction-engine/lib/check-page.lib.js'

import FetchLicenceDal from '../../../dal/licences/add/fetch-licence.dal.js'
import LicenceNumberPresenter from '../../../presenters/licences/add/licence-number.presenter.js'
import LicenceNumberValidator from '../../../validators/licences/add/licence-number.validator.js'

/**
 * Orchestrates validating the data for the '/licences/add/{sessionId}/licence-number' page
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 * @param {object} auth - The auth object taken from `request.auth` containing user details
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitLicenceNumberService(sessionId, payload, auth) {
  const session = await FetchSessionDal(sessionId)

  const { id: userId } = auth.credentials.user

  const licence = payload.licenceRef ? await FetchLicenceDal(payload.licenceRef) : null

  const validationResult = _validate(payload, licence, userId)

  if (!validationResult) {
    await _save(session, licence)

    return {
      redirectUrl: checkUrl(session, `/ext/licences/add/${sessionId}/fao`)
    }
  }

  session.licenceRef = payload.licenceRef ?? null

  const pageData = LicenceNumberPresenter(session)

  return {
    activeNavBar: 'manage-access',
    error: validationResult,
    ...pageData
  }
}

async function _save(session, licence) {
  session.address = licence.licenceVersions[0].address
  session.licenceDocumentHeaderId = licence.licenceDocumentHeader.id
  session.licenceHolder = licence.$licenceHolder()
  session.licenceId = licence.id
  session.licenceRef = licence.licenceRef

  return session.$update()
}

function _validate(payload, licence, userId) {
  const validationResult = LicenceNumberValidator(payload, licence, userId)

  return formatValidationResult(validationResult)
}
