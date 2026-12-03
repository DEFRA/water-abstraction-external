/**
 * Orchestrates presenting the data for the '/users/reset-password/change-password/{resetGuid}' page
 *
 * @module ViewChangePasswordService
 */

import { flashNotification } from 'water-abstraction-engine/lib/general.lib.js'

import ChangePasswordPresenter from '../../../presenters/users/reset-password/change-password.presenter.js'
import FetchUserByResetGuidDal from '../../../dal/users/fetch-user-by-reset-guid.dal.js'

const LINK_EXPIRY_IN_HOURS = 48

/**
 * Orchestrates presenting the data for the '/users/reset-password/change-password/{resetGuid}' page
 *
 * If the link has been used, replaced by a newer email, or is more than 48 hours old, we send the user to the reset
 * password email page to request a new link. The 48 hour expiry is new: the legacy service does not expire the link.
 *
 * @param {string} resetGuid - The reset GUID from the emailed link
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} The redirect URL, or the data formatted for the view template
 */
export default async function viewChangePasswordService(resetGuid, yar) {
  const user = await FetchUserByResetGuidDal(resetGuid)

  if (!user || _expired(user.resetGuidCreatedAt)) {
    return _linkExpired(yar)
  }

  const pageData = ChangePasswordPresenter()

  return {
    ...pageData
  }
}

function _expired(resetGuidCreatedAt) {
  if (!resetGuidCreatedAt) {
    return true
  }

  const expiresAt = new Date(resetGuidCreatedAt)

  expiresAt.setHours(expiresAt.getHours() + LINK_EXPIRY_IN_HOURS)

  return new Date() > expiresAt
}

function _linkExpired(yar) {
  flashNotification(
    yar,
    'Link expired',
    `Links only work for ${LINK_EXPIRY_IN_HOURS} hours, and only the most recent link we sent works.`
  )

  return {
    redirectUrl: '/ext/users/reset-password/email'
  }
}
