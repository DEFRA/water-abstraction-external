/**
 * Formats data for the '/licences/add/{sessionId}/fao' page
 * @module FaoPresenter
 */

import { checkUrl } from 'water-abstraction-engine/lib/check-page.lib.js'

/**
 * Formats data for the '/licences/add/{sessionId}/fao' page
 *
 * @param {module:SessionModel} session - The session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function faoPresenter(session) {
  return {
    backLink: {
      href: checkUrl(session, `/ext/licences/add/${session.id}/licence-number`),
      text: 'Back'
    },
    fao: session.fao ?? null,
    pageTitle: 'Tell us if you want the security code marked for someone’s attention'
  }
}
