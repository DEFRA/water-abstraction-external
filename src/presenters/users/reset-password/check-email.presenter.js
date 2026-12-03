/**
 * Formats data for the '/users/reset-password/check-email' page
 * @module CheckEmailPresenter
 */

/**
 * Formats data for the '/users/reset-password/check-email' page
 *
 * @returns {object} The data formatted for the view template
 */
export default function checkEmailPresenter() {
  return {
    pageTitle: 'Check your email',
    resetPasswordLink: '/ext/users/reset-password/email'
  }
}
