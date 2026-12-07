/**
 * Formats data for the '/licences/add/letter-sent/{notificationId}' page
 * @module LetterSentPresenter
 */

/**
 * Formats data for the '/licences/add/letter-sent/{notificationId}' page
 *
 * Shows the address the security code letter is being sent to, taken from the address lines we sent to Notify.
 *
 * @param {module:NotificationModel} notification - The security code letter notification
 *
 * @returns {object} The data formatted for the view template
 */
export default function letterSentPresenter(notification) {
  return {
    address: _address(notification.personalisation),
    links: {
      addAnotherLicence: '/ext/licences/add/setup'
    },
    pageTitle: 'We are sending you a letter'
  }
}

/**
 * The address lines are shown exactly as they were saved to the notification and sent to Notify. This means the first
 * lines will be the name or department the letter is marked for the attention of (if one was entered) and the licence
 * holder, followed by the licence's address.
 *
 * @private
 */
function _address(personalisation) {
  return [
    personalisation.address_line_1,
    personalisation.address_line_2,
    personalisation.address_line_3,
    personalisation.address_line_4,
    personalisation.address_line_5,
    personalisation.address_line_6,
    personalisation.address_line_7
  ].filter(Boolean)
}
