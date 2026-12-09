/**
 * Formats the data needed to create the security code letter notification for a licence being added
 * @module SecurityCodeNotificationPresenter
 */

import NotifyAddressPresenter from 'water-abstraction-engine/presenters/notices/setup/notify-address.presenter.js'
import ServerConfig from 'water-abstraction-engine/config/server.config.js'
import { NOTIFY_TEMPLATES } from 'water-abstraction-engine/lib/notify-templates.lib.js'

const MAX_ADDRESS_LINES = 7

/**
 * Formats the data needed to create the security code letter notification for a licence being added
 *
 * The notification we save differs from the ones the legacy service created in a few ways.
 *
 * - `licences` - legacy saved an empty array. We do not set it at all. We deliberately do not save the licence being
 * added because the system's licence communications page finds a licence's notifications by this field, and expects
 * each one to be linked to a notice (event). This letter is not, so saving the licence would break that page
 * - `templateId` - legacy left this empty because it looked the template up from its `notify_templates` table when
 * sending. We save it, as the system does for the letters it sends
 * - `send_after` and the status check fields - legacy's notification process set these. We leave them empty, as we do
 * for the other notifications this app creates, and leave checking the status to the system's notification status job
 *
 * We still set `recipient` to 'n/a', which is what legacy saved for its letters.
 *
 * @param {module:SessionModel} session - The session instance
 * @param {string} securityCode - The security code to send to the user in the letter
 *
 * @returns {object} The data needed to create the notification
 */
export default function securityCodeNotificationPresenter(session, securityCode) {
  const { address, fao, licenceHolder, licenceRef } = session

  return {
    messageRef: 'security_code_letter',
    messageType: 'letter',
    personalisation: {
      ..._address(address, fao, licenceHolder),
      accesscode: securityCode,
      licence_ref: licenceRef,
      licenceholder: licenceHolder,
      siteaddress: ServerConfig.domains.external
    },
    recipient: 'n/a',
    templateId: NOTIFY_TEMPLATES.users.securityCodeLetter
  }
}

/**
 * Formats the licence holder and licence address into the address lines for the letter
 *
 * The letter is addressed to the licence holder at the licence's address. If the user entered an FAO, it is added above
 * the licence holder. As in the legacy service, if the address already uses all the lines Notify allows, the FAO is
 * added to the start of the first line instead.
 *
 * Legacy sent `address_line_1` to `address_line_6` plus a separate `postcode`. We use the `NotifyAddressPresenter`, the
 * same as the system's letters, which puts the postcode (or country) on the last line and can use all 7 lines Notify
 * allows.
 *
 * @private
 */
function _address(address, fao, licenceHolder) {
  const addressLines = Object.values(NotifyAddressPresenter({ name: licenceHolder, ...address }))

  let linesWithFao

  if (!fao) {
    linesWithFao = addressLines
  } else if (addressLines.length >= MAX_ADDRESS_LINES) {
    linesWithFao = [`${fao}, ${addressLines[0]}`, ...addressLines.slice(1)]
  } else {
    linesWithFao = [fao, ...addressLines]
  }

  const notifyAddress = {}

  for (const [index, line] of linesWithFao.entries()) {
    notifyAddress[`address_line_${index + 1}`] = line
  }

  return notifyAddress
}
