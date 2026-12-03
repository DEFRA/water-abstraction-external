/**
 * Orchestrates validating the data for the '/users/reset-password/change-password/{resetGuid}' page
 *
 * @module SubmitChangePasswordService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'
import { flashNotification } from 'water-abstraction-engine/lib/general.lib.js'

import ChangePasswordPresenter from '../../../presenters/users/reset-password/change-password.presenter.js'
import CreatePasswordValidator from '../../../validators/users/register/create-password.validator.js'
import FetchUserByResetGuidDal from '../../../dal/users/fetch-user-by-reset-guid.dal.js'
import UpdatePasswordByResetDal from '../../../dal/users/update-password-by-reset.dal.js'

const LINK_EXPIRY_IN_HOURS = 48

/**
 * Orchestrates validating the data for the '/users/reset-password/change-password/{resetGuid}' page
 *
 * If the link has been used, replaced by a newer email, or is more than 48 hours old, we send the user to the reset
 * password email page to request a new link. The 48 hour expiry is new: the legacy service does not expire the link.
 *
 * If valid, the new password is saved for the user with the reset GUID, and the user is redirected to the sign in
 * page.
 *
 * @param {string} resetGuid - The reset GUID for the user
 * @param {object} payload - The submitted form data
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} The redirect URL, or the data formatted for the view template with errors
 */
export default async function submitChangePasswordService(resetGuid, payload, yar) {
  const user = await FetchUserByResetGuidDal(resetGuid)
  const validationResult = _validate(payload)

  if (!user || _expired(user.resetGuidCreatedAt)) {
    return _linkExpired(yar)
  } else if (!validationResult) {
    await UpdatePasswordByResetDal(resetGuid, payload.password)

    return {
      redirectUrl: '/signin'
    }
  }

  const pageData = ChangePasswordPresenter(payload?.confirmPassword, payload?.password)

  return {
    error: validationResult,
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

function _validate(payload) {
  const validationResult = CreatePasswordValidator(payload)

  return formatValidationResult(validationResult)
}
