/**
 * Formats data for the '/users/change-password/{sessionId}/current-password' page
 * @module CurrentPasswordPresenter
 */

/**
 * Formats data for the '/users/change-password/{sessionId}/current-password' page
 *
 * @param {object} session - The session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function currentPasswordPresenter(session) {
  return {
    backLink: {
      href: '',
      text: 'Back'
    },
    pageTitle: ''
  }
}
