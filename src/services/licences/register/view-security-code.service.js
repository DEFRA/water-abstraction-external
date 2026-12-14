/**
 * Orchestrates presenting the data for the '/licences/register/security-code' page
 *
 * @module ViewSecurityCodeService
 */

import SecurityCodePresenter from '../../../presenters/licences/register/security-code.presenter.js'

/**
 * Orchestrates presenting the data for the '/licences/register/security-code' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function viewSecurityCodeService() {
  const pageData = SecurityCodePresenter()

  return {
    activeNavBar: 'manage-access',
    ...pageData
  }
}
