/**
 * Formats data for the '/users/register/check-email' page
 * @module CheckEmailPresenter
 */

/**
 * Formats data for the '/users/register/check-email' page
 *
 * @param {string} [email] - The email address flashed when the user submitted it, if any
 *
 * @returns {object} The data formatted for the view template
 */
export default function checkEmailPresenter(email) {
  return {
    email,
    pageTitle: 'Confirm your email address',
    sendAgainLink: '/ext/users/register/resend-email'
  }
}
