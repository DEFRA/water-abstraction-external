/**
 * Orchestrates presenting the data for the '/users/change-password/success' page
 *
 * @module ViewSuccessService
 */

import SuccessPresenter from '../../../presenters/users/change-password/success.presenter.js'

/**
 * Orchestrates presenting the data for the '/users/change-password/success' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewSuccessService() {
  const pageData = SuccessPresenter()

  return {
    ...pageData
  }
}
