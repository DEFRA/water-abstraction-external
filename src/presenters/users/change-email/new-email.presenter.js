/**
 * Formats data for the '/users/change-email/{sessionId}/new-email' page
 * @module NewEmailPresenter
 */

/**
 * Formats data for the '/users/change-email/{sessionId}/new-email' page
 *
 * @param {object} session - The session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function newEmailPresenter(session) {
  return {
    backLink: {
      href: '/account',
      text: 'Back'
    },
    pageTitle: 'Change your email address'
  }
}
