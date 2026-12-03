/**
 * Orchestrates presenting the data for the '' page
 *
 * @module ViewChangePasswordService
 */

import ChangePasswordPresenter from '../../../presenters/users/reset-password/change-password.presenter.js'

/**
 * Orchestrates presenting the data for the '' page
 *
 * @param {string} resetGuid - The reset GUID for the user
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewChangePasswordService(resetGuid) {
  const pageData = ChangePasswordPresenter()

  return {
    ...pageData
  }
}
