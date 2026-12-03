/**
 * Orchestrates validating the data for the '/users/reset-password/change-password/{resetGuid}' page
 *
 * @module SubmitChangePasswordService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import ChangePasswordPresenter from '../../../presenters/users/reset-password/change-password.presenter.js'
import CreatePasswordValidator from '../../../validators/users/register/create-password.validator.js'
import UpdatePasswordByResetDal from '../../../dal/users/update-password-by-reset.dal.js'

/**
 * Orchestrates validating the data for the '/users/reset-password/change-password/{resetGuid}' page
 *
 * If valid, the new password is saved for the user with the reset GUID, and the user is redirected to the sign in
 * page.
 *
 * @param {string} resetGuid - The reset GUID for the user
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The redirect URL, or the data formatted for the view template with errors
 */
export default async function submitChangePasswordService(resetGuid, payload) {
  const validationResult = _validate(payload)

  if (!validationResult) {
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

function _validate(payload) {
  const validationResult = CreatePasswordValidator(payload)

  return formatValidationResult(validationResult)
}
