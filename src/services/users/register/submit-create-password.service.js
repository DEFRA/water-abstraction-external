/**
 * Orchestrates validating the data for the '/users/register/create-password/{resetGuid}' page
 * @module SubmitCreatePasswordService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import CreatePasswordPresenter from '../../../presenters/users/register/create-password.presenter.js'
import CreatePasswordValidator from '../../../validators/users/register/create-password.validator.js'
import UpdatePasswordDal from '../../../dal/users/update-password.dal.js'

/**
 * Orchestrates validating the data for the '/users/register/create-password/{resetGuid}' page
 *
 * If valid, the password is saved against the user with the reset GUID, and the user is redirected to the sign in
 * page, as legacy does.
 *
 * If invalid, the page data is returned with the validation errors and the passwords entered.
 *
 * @param {string} resetGuid - The reset GUID from the verification email link
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The redirect URL, or the data formatted for the view template with errors
 */
export default async function submitCreatePasswordService(resetGuid, payload) {
  const validationResult = _validate(payload)

  if (!validationResult) {
    await UpdatePasswordDal(resetGuid, payload.password)

    return {
      redirectUrl: '/signin'
    }
  }

  const pageData = CreatePasswordPresenter(payload?.confirmPassword, payload?.password)

  return {
    error: validationResult,
    ...pageData
  }
}

function _validate(payload) {
  const validationResult = CreatePasswordValidator(payload)

  return formatValidationResult(validationResult)
}
