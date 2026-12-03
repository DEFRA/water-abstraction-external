/**
 * Checks the reset GUID in a link we emailed to the user is still valid
 * @module CheckResetLinkService
 */

import { flashNotification } from 'water-abstraction-engine/lib/general.lib.js'

import FetchUserByResetGuidDal from '../../dal/users/fetch-user-by-reset-guid.dal.js'

const LINK_EXPIRY_IN_HOURS = 48

/**
 * Checks the reset GUID in a link we emailed to the user is still valid
 *
 * Used by both the create password and reset password journeys. The link is valid if a user has the reset GUID and it
 * was created no more than 48 hours ago.
 *
 * If the link has been used, replaced by a newer email, or is more than 48 hours old, we set a "Link expired"
 * notification for the page the caller sends the user to. The 48 hour expiry is new: the legacy service does not
 * expire the link.
 *
 * @param {string} resetGuid - The reset GUID from the emailed link
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<boolean>} true if the link is valid, else false
 */
export default async function checkResetLinkService(resetGuid, yar) {
  const user = await FetchUserByResetGuidDal(resetGuid)

  if (!user || _expired(user.resetGuidCreatedAt)) {
    flashNotification(
      yar,
      'Link expired',
      `Links only work for ${LINK_EXPIRY_IN_HOURS} hours, and only the most recent link we sent works.`
    )

    return false
  }

  return true
}

function _expired(resetGuidCreatedAt) {
  if (!resetGuidCreatedAt) {
    return true
  }

  const expiresAt = new Date(resetGuidCreatedAt)

  expiresAt.setHours(expiresAt.getHours() + LINK_EXPIRY_IN_HOURS)

  return new Date() > expiresAt
}
