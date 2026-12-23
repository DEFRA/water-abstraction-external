/**
 * Controller for /users/change-password endpoints
 *
 * @module UsersChangePasswordController
 */

import InitiateSessionService from '../../services/users/change-password/initiate-session.service.js'
import SubmitNewPasswordService from '../../services/users/change-password/submit-new-password.service.js'
import ViewNewPasswordService from '../../services/users/change-password/view-new-password.service.js'
import ViewSuccessService from '../../services/users/change-password/view-success.service.js'

export async function setup(_request, h) {
  const session = await InitiateSessionService()

  return h.redirect(`/ext/users/current-password/${session.id}`)
}

export async function submitNewPassword(request, h) {
  const {
    auth,
    payload,
    params: { sessionId }
  } = request

  const pageData = await SubmitNewPasswordService(sessionId, payload, auth)

  if (pageData.error) {
    return h.view('users/change-password/new-password.njk', pageData)
  }

  return h.redirect('/ext/users/change-password/success')
}

export async function viewNewPassword(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewNewPasswordService(sessionId)

  return h.view('users/change-password/new-password.njk', pageData)
}

export async function viewSuccess(_request, h) {
  const pageData = ViewSuccessService()

  return h.view('users/change-password/success.njk', pageData)
}
