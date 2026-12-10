/**
 * Formats data for the '/licences/register/security-code' page
 * @module SecurityCodePresenter
 */

/**
 * Formats data for the '/licences/register/security-code' page
 *
 * @param {string} [securityCode] - The security code entered by the user, if the page is being re-shown with an error
 *
 * @returns {object} The data formatted for the view template
 */
export default function securityCodePresenter(securityCode = null) {
  return {
    pageTitle: 'Enter your security code',
    securityCode
  }
}
