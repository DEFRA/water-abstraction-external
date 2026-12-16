/**
 * Orchestrates presenting the data for the '/users/change-password/current-password' page
 *
 * @module ViewCurrentPasswordService
 */

import CurrentPasswordPresenter from '../../../presenters/users/change-password/current-password.presenter.js'

/**
 * Orchestrates presenting the data for the '/users/change-password/current-password' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewCurrentPasswordService() {
  const pageData = CurrentPasswordPresenter()

  return {
    ...pageData
  }
}
