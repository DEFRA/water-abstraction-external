/**
 * Formats data for the '' page
 * @module CheckPresenter
 */

/**
 * Formats data for the '' page
 *
 * @param {object} session - The session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function checkPresenter(session) {
  return {
    backLink: {
      href: '',
      text: 'Back'
    },
    pageTitle: ''
  }
}
