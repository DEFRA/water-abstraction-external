/**
 * Orchestrates validating the data for the '' page
 *
 * @module SubmitChangePasswordService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import ChangePasswordPresenter from '../../../presenters/users/reset-password/change-password.presenter.js'
import ChangePasswordValidator from '../../../validators/users/reset-password/change-password.validator.js'

/**
 * Orchestrates validating the data for the '' page
 *
 * @param {string} resetGuid - The reset GUID for the user
 * @param {object} payload - The submitted form data
 *
 * @returns {object} The data formatted for the view template
 */
export default function submitChangePasswordService(resetGuid, payload) {
  const validationResult = _validate(payload)

  if (!validationResult) {
    return {}
  }

  const pageData = ChangePasswordPresenter()

  return {
    error: validationResult,
    ...pageData
  }
}

function _validate(payload) {
  const validationResult = ChangePasswordValidator(payload)

  return formatValidationResult(validationResult)
}
