/**
 * Controller for /licences/add endpoints
 *
 * @module LicencesAddController
 */

import InitiateSessionService from '../../services/licences/add/initiate-session.service.js'
import SubmitLicenceNumberService from '../../services/licences/add/submit-licence-number.service.js'
import ViewLicenceNumberService from '../../services/licences/add/view-licence-number.service.js'

export async function setup(_request, h) {
  const session = await InitiateSessionService()

  return h.redirect(`/ext/licences/add/${session.id}/licence-number`)
}

export async function submitLicenceNumber(request, h) {
  const {
    payload,
    params: { sessionId }
  } = request

  const pageData = await SubmitLicenceNumberService(sessionId, payload)

  if (pageData.error) {
    return h.view('licences/add/licence-number.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function viewLicenceNumber(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewLicenceNumberService(sessionId)

  return h.view('licences/add/licence-number.njk', pageData)
}
