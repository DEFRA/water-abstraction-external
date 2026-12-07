/**
 * Formats data for the '/licences/add/{sessionId}/check' page
 * @module CheckPresenter
 */

/**
 * Formats data for the '/licences/add/{sessionId}/check' page
 *
 * @param {module:SessionModel} session - The session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function checkPresenter(session) {
  const { fao, id: sessionId, licenceRef } = session

  return {
    fao: fao ?? null,
    licenceRef,
    links: {
      cancel: `/ext/licences/add/${sessionId}/cancel`,
      fao: `/ext/licences/add/${sessionId}/fao`,
      licenceRef: `/ext/licences/add/${sessionId}/licence-number`
    },
    pageTitle: 'Check your answers'
  }
}
