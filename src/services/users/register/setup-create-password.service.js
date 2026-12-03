/**
 * Checks the create password link and redirects the user to the create password page
 * @module SetupCreatePasswordService
 */

import CheckResetLinkService from '../check-reset-link.service.js'

/**
 * Checks the create password link and redirects the user to the create password page
 *
 * The user arrives from the link in their verification email. If the link is valid, we send them to the create
 * password page. If not, we send them to the email page to start again.
 *
 * @param {string} resetGuid - The reset GUID from the verification email link
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} The redirect URL
 */
export default async function setupCreatePasswordService(resetGuid, yar) {
  const valid = await CheckResetLinkService(resetGuid, yar)

  if (valid) {
    return { redirectUrl: `/ext/users/register/create-password/${resetGuid}` }
  } else {
    return { redirectUrl: '/ext/users/register/email' }
  }
}
