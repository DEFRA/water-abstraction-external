/**
 * Formats the data needed to create the security code letter notification for a licence being added
 * @module SecurityCodeNotificationPresenter
 */

import NotifyAddressPresenter from 'water-abstraction-engine/presenters/notices/setup/notify-address.presenter.js'
import ServerConfig from 'water-abstraction-engine/config/server.config.js'
import { NOTIFY_TEMPLATES } from 'water-abstraction-engine/lib/notify-templates.lib.js'

// TODO: Replace with the code from the user verification once we create it
const ACCESS_CODE = 'ABC12'
const MAX_ADDRESS_LINES = 7

/**
 * Formats the data needed to create the security code letter notification for a licence being added
 *
 * The letter is addressed to the licence holder at the licence's address. If the user entered a name or department for
 * the letter to be marked for the attention of, it is added above the licence holder. As in the legacy service, if the
 * address already uses all the lines Notify allows, it is added to the start of the first line instead.
 *
 * The notification we save differs from the ones the legacy service created in a few ways.
 *
 * - `licences` - legacy saved an empty array. We do not set it at all. We deliberately do not save the licence being
 * added because the system's licence communications page finds a licence's notifications by this field, and expects
 * each one to be linked to a notice (event). This letter is not, so saving the licence would break that page
 * - `templateId` - legacy left this empty because it looked the template up from its `notify_templates` table when
 * sending. We save it, as the system does for the letters it sends
 * - address lines - legacy sent `address_line_1` to `address_line_6` plus a separate `postcode`. We use the
 * `NotifyAddressPresenter`, the same as the system's letters, which puts the postcode (or country) on the last line and
 * can use all 7 lines Notify allows. The address also now comes from the licence's current licence version rather than
 * the licence document header's metadata
 * - `send_after` and the status check fields - legacy's notification process set these. We leave them empty, as we do
 * for the other notifications this app creates, and leave checking the status to the system's notification status job
 *
 * We still set `recipient` to 'n/a', which is what legacy saved for its letters.
 *
 * @param {module:SessionModel} session - The session instance
 *
 * @returns {object} The data needed to create the notification
 */
export default function securityCodeNotificationPresenter(session) {
  const { address, fao, licenceHolder, licenceRef } = session

  return {
    messageRef: 'security_code_letter',
    messageType: 'letter',
    personalisation: {
      ..._address(address, fao, licenceHolder),
      accesscode: ACCESS_CODE,
      licence_ref: licenceRef,
      licenceholder: licenceHolder,
      siteaddress: ServerConfig.domains.external
    },
    recipient: 'n/a',
    templateId: NOTIFY_TEMPLATES.users.securityCodeLetter
  }
}

function _address(address, fao, licenceHolder) {
  const addressLines = Object.values(NotifyAddressPresenter({ name: licenceHolder, ...address }))

  if (fao && addressLines.length >= MAX_ADDRESS_LINES) {
    addressLines[0] = `${fao}, ${addressLines[0]}`
  } else if (fao) {
    addressLines.unshift(fao)
  }

  const notifyAddress = {}

  for (const [index, line] of addressLines.entries()) {
    notifyAddress[`address_line_${index + 1}`] = line
  }

  return notifyAddress
}
