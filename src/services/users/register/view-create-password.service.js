/**
 * Orchestrates presenting the data for the '/users/register/create-password/{resetGuid}' page
 * @module ViewCreatePasswordService
 */

import CreatePasswordPresenter from '../../../presenters/users/register/create-password.presenter.js'

/**
 * Orchestrates presenting the data for the '/users/register/create-password/{resetGuid}' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewCreatePasswordService() {
  return CreatePasswordPresenter()
}
