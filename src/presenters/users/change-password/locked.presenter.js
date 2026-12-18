/**
 * Formats data for the '/users/change-password/locked' page
 * @module LockedPresenter
 */

/**
 * Formats data for the '/users/change-password/locked' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function lockedPresenter() {
  return {
    licencesLink: '/licences',
    pageTitle: 'Try again later'
  }
}
