/**
 * Orchestrates presenting the data for the '/users/change-password/locked' page
 *
 * @module ViewLockedService
 */

import LockedPresenter from '../../../presenters/users/change-password/locked.presenter.js'

/**
 * Orchestrates presenting the data for the '/users/change-password/locked' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewLockedService() {
  const pageData = LockedPresenter()

  return {
    ...pageData
  }
}
