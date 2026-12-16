/**
 * Formats data for the '/users/change-password/success' page
 * @module SuccessPresenter
 */

/**
 * Formats data for the '/users/change-password/success' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function successPresenter() {
  return {
    licencesLink: '/licences',
    pageTitle: 'Your password has been changed'
  }
}
