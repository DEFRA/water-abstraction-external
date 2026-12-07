/**
 * Formats data for the '/licences/add/{sessionId}/cancel' page
 * @module CancelPresenter
 */

/**
 * Formats data for the '/licences/add/{sessionId}/cancel' page
 *
 * @param {module:SessionModel} session - The session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function cancelPresenter(session) {
  return {
    backLink: {
      href: `/ext/licences/add/${session.id}/check`,
      text: 'Back'
    },
    licenceRef: session.licenceRef,
    pageTitle: 'You are about to cancel adding this licence'
  }
}
