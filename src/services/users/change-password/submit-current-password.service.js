/**
 * Orchestrates validating the data for the '/users/change-password/current-password' page
 *
 * @module SubmitCurrentPasswordService
 */

import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'

import CurrentPasswordPresenter from '../../../presenters/users/change-password/current-password.presenter.js'
import CurrentPasswordValidator from '../../../validators/users/change-password/current-password.validator.js'

/**
 * Orchestrates validating the data for the '/users/change-password/current-password' page
 *
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitCurrentPasswordService(payload) {
  const validationResult = _validate(payload)

  if (!validationResult) {
    return {}
  }

  const pageData = CurrentPasswordPresenter()

  return {
    error: validationResult,
    ...pageData
  }
}

function _validate(payload) {
  const validationResult = CurrentPasswordValidator(payload)

  return formatValidationResult(validationResult)
}
