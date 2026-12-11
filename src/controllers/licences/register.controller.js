/**
 * Controller for /licences/register endpoints
 *
 * @module LicencesRegisterController
 */

import SubmitSecurityCodeService from '../../services/licences/register/submit-security-code.service.js'
import ViewSecurityCodeService from '../../services/licences/register/view-security-code.service.js'

export async function submitSecurityCode(request, h) {
  const { auth, payload } = request

  const pageData = await SubmitSecurityCodeService(payload, auth)

  if (pageData.error) {
    return h.view('licences/register/security-code.njk', pageData)
  }

  return h.redirect('/licences')
}

export async function viewSecurityCode(_request, h) {
  const pageData = await ViewSecurityCodeService()

  return h.view('licences/register/security-code.njk', pageData)
}
