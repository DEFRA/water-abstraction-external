/**
 * Controller for /users/change-email endpoints
 *
 * @module UsersChangeEmailController
 */

import InitiateSessionService from '../../services/users/change-email/initiate-session.service.js'
import SubmitNewEmailService from '../../services/users/change-email/submit-new-email.service.js'
import ViewNewEmailService from '../../services/users/change-email/view-new-email.service.js'

export async function setup(_request, h) {
  const session = await InitiateSessionService()

  return h.redirect(`/ext/users/current-password/${session.id}`)
}

export async function submitNewEmail(request, h) {
  const {
    auth,
    payload,
    params: { sessionId }
  } = request

  const pageData = await SubmitNewEmailService(sessionId, payload, auth)

  if (pageData.error) {
    return h.view('users/change-email/new-email.njk', pageData)
  }

  return h.redirect(`/ext/users/change-email/${sessionId}/verify-email`)
}

export async function viewNewEmail(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewNewEmailService(sessionId)

  return h.view('users/change-email/new-email.njk', pageData)
}
