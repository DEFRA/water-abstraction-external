/**
 * Controller for /licences/add endpoints
 *
 * @module LicencesAddController
 */

import InitiateSessionService from '../../services/licences/add/initiate-session.service.js'
import SubmitCheckService from '../../services/licences/add/submit-check.service.js'
import SubmitFaoService from '../../services/licences/add/submit-fao.service.js'
import SubmitLicenceNumberService from '../../services/licences/add/submit-licence-number.service.js'
import ViewCheckService from '../../services/licences/add/view-check.service.js'
import ViewFaoService from '../../services/licences/add/view-fao.service.js'
import ViewLicenceNumberService from '../../services/licences/add/view-licence-number.service.js'

export async function setup(_request, h) {
  const session = await InitiateSessionService()

  return h.redirect(`/ext/licences/add/${session.id}/licence-number`)
}

export async function submitCheck(request, h) {
  const { sessionId } = request.params

  const pageData = await SubmitCheckService(sessionId)

  return h.redirect(pageData.redirectUrl)
}

export async function submitFao(request, h) {
  const {
    payload,
    params: { sessionId }
  } = request

  const pageData = await SubmitFaoService(sessionId, payload)

  if (pageData.error) {
    return h.view('licences/add/fao.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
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

export async function viewCheck(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewCheckService(sessionId)

  return h.view('licences/add/check.njk', pageData)
}

export async function viewFao(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewFaoService(sessionId)

  return h.view('licences/add/fao.njk', pageData)
}

export async function viewLicenceNumber(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewLicenceNumberService(sessionId)

  return h.view('licences/add/licence-number.njk', pageData)
}
