/**
 * Checks the reset password link and redirects the user to the change password page
 * @module SetupChangePasswordService
 */

import CheckResetLinkService from '../check-reset-link.service.js'

/**
 * Checks the reset password link and redirects the user to the change password page
 *
 * The user arrives from the link in their reset password email. If the link is valid, we send them to the change
 * password page. If not, we send them to the reset password email page to request a new link.
 *
 * @param {string} resetGuid - The reset GUID from the reset password email link
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} The redirect URL
 */
export default async function setupChangePasswordService(resetGuid, yar) {
  const valid = await CheckResetLinkService(resetGuid, yar)

  if (valid) {
    return { redirectUrl: `/ext/users/reset-password/change-password/${resetGuid}` }
  } else {
    return { redirectUrl: '/ext/users/reset-password/email' }
  }
}
