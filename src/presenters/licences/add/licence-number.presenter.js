/**
 * Formats data for the '/licences/add/{sessionId}/licence-number' page
 * @module LicenceNumberPresenter
 */

/**
 * Formats data for the '/licences/add/{sessionId}/licence-number' page
 *
 * @param {module:SessionModel} session - The session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function licenceNumberPresenter(session) {
  return {
    backLink: _backLink(session),
    licenceRef: session.licenceRef ?? null,
    pageTitle: 'Add a licence'
  }
}

function _backLink(session) {
  const { checkPageVisited, id: sessionId } = session

  if (checkPageVisited) {
    return {
      href: `/ext/licences/add/${sessionId}/check`,
      text: 'Back'
    }
  }

  return {
    href: '/licences',
    text: 'Back'
  }
}
