/**
 * Formats data for the '' page
 * @module SecurityCodePresenter
 */

/**
 * Formats data for the '' page
 *
 * @param {object} session - The session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function securityCodePresenter(session) {
  return {
    backLink: {
      href: '',
      text: 'Back'
    },
    pageTitle: ''
  }
}
