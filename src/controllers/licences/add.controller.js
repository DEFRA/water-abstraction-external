/**
 * Controller for /licences/add endpoints
 *
 * @module LicencesAddController
 */

import InitiateSessionService from '../../services/licences/add/initiate-session.service.js'
import SubmitCancelService from '../../services/licences/add/submit-cancel.service.js'
import SubmitCheckService from '../../services/licences/add/submit-check.service.js'
import SubmitFaoService from '../../services/licences/add/submit-fao.service.js'
import SubmitLicenceNumberService from '../../services/licences/add/submit-licence-number.service.js'
import ViewCancelService from '../../services/licences/add/view-cancel.service.js'
import ViewCheckService from '../../services/licences/add/view-check.service.js'
import ViewFaoService from '../../services/licences/add/view-fao.service.js'
import ViewLetterSentService from '../../services/licences/add/view-letter-sent.service.js'
import ViewLicenceNumberService from '../../services/licences/add/view-licence-number.service.js'

export async function setup(_request, h) {
  const session = await InitiateSessionService()

  return h.redirect(`/ext/licences/add/${session.id}/licence-number`)
}

export async function submitCancel(request, h) {
  const { sessionId } = request.params

  const { redirectUrl } = await SubmitCancelService(sessionId)

  return h.redirect(redirectUrl)
}

export async function submitCheck(request, h) {
  const { sessionId } = request.params

  const pageData = await SubmitCheckService(sessionId, request.auth)

  return h.redirect(pageData.redirectUrl)
}

export async function submitFao(request, h) {
  const {
    payload,
    params: { sessionId },
    yar
  } = request

  const pageData = await SubmitFaoService(sessionId, payload, yar)

  if (pageData.error) {
    return h.view('licences/add/fao.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function submitLicenceNumber(request, h) {
  const {
    auth,
    payload,
    params: { sessionId },
    yar
  } = request

  const pageData = await SubmitLicenceNumberService(sessionId, payload, auth, yar)

  if (pageData.error) {
    return h.view('licences/add/licence-number.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function viewCancel(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewCancelService(sessionId)

  return h.view('licences/add/cancel.njk', pageData)
}

export async function viewCheck(request, h) {
  const {
    params: { sessionId },
    yar
  } = request

  const pageData = await ViewCheckService(sessionId, yar)

  return h.view('licences/add/check.njk', pageData)
}

export async function viewFao(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewFaoService(sessionId)

  return h.view('licences/add/fao.njk', pageData)
}

export async function viewLetterSent(request, h) {
  const { notificationId } = request.params

  const pageData = await ViewLetterSentService(notificationId)

  return h.view('licences/add/letter-sent.njk', pageData)
}

export async function viewLicenceNumber(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewLicenceNumberService(sessionId)

  return h.view('licences/add/licence-number.njk', pageData)
}
