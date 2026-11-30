/**
 * Initiates the session record used for a new user creating their password
 * @module InitiateCreatePasswordSessionService
 */

import CreateSessionDal from 'water-abstraction-engine/dal/create-session.dal.js'
import { flashNotification } from 'water-abstraction-engine/lib/general.lib.js'

import FetchUserByResetGuidDal from '../../../dal/users/fetch-user-by-reset-guid.dal.js'

const LINK_EXPIRY_IN_HOURS = 48

/**
 * Initiates the session record used for a new user creating their password
 *
 * The user arrives from the link in their verification email. If the reset GUID in the link matches a user, we save
 * them to a new session and send them to the create password page.
 *
 * If the link has been used, replaced by a newer email, or is more than 48 hours old, we send the user to the email
 * page to start again. The 48 hour expiry is new: the legacy service does not expire the link.
 *
 * @param {string} resetGuid - The reset GUID from the verification email link
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} The redirect URL
 */
export default async function initiateCreatePasswordSessionService(resetGuid, yar) {
  const user = await FetchUserByResetGuidDal(resetGuid)

  if (!user || _expired(user.resetGuidCreatedAt)) {
    return _linkExpired(yar)
  }

  const session = await CreateSessionDal({ user })

  return {
    redirectUrl: `/ext/users/register/${session.id}/create-password`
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

async function _linkExpired(yar) {
  const session = await CreateSessionDal()

  flashNotification(
    yar,
    'Link expired',
    `Links only work for ${LINK_EXPIRY_IN_HOURS} hours, and only the most recent link we sent works.`
  )

  return {
    redirectUrl: `/ext/users/register/${session.id}/email`
  }
}
