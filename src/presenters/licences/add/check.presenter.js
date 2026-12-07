/**
 * Formats data for the '/licences/add/{sessionId}/check' page
 * @module CheckPresenter
 */

import NotifyAddressPresenter from 'water-abstraction-engine/presenters/notices/setup/notify-address.presenter.js'

/**
 * Formats data for the '/licences/add/{sessionId}/check' page
 *
 * @param {module:SessionModel} session - The session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function checkPresenter(session) {
  const { address, fao, id: sessionId, licenceHolder, licenceRef } = session

  return {
    address: _address(address, licenceHolder),
    fao: fao ?? null,
    licenceHolder,
    licenceRef,
    links: {
      cancel: `/ext/licences/add/${sessionId}/cancel`,
      fao: `/ext/licences/add/${sessionId}/fao`,
      licenceRef: `/ext/licences/add/${sessionId}/licence-number`
    },
    pageTitle: 'Check your answers'
  }
}

/**
 * The name is always set to address line 1 when using the notify address presenter. We remove it because the licence
 * holder is shown directly above and would look like a duplicate.
 *
 * @private
 */
function _address(address, licenceHolder) {
  const notifyAddress = NotifyAddressPresenter({
    name: licenceHolder,
    ...address
  })

  delete notifyAddress.address_line_1

  return Object.values(notifyAddress)
}
