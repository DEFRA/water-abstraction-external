/**
 * Sends the reset password email to the user with the email address, if they have an account
 * @module ResetPasswordService
 */

import CreateNotificationDal from '../../../dal/notifications/create-notification.dal.js'
import FetchUserByEmailDal from '../../../dal/users/fetch-user-by-email.dal.js'
import ResetPasswordNotificationPresenter from '../../../presenters/users/reset-password/reset-password-notification.presenter.js'
import SendResetPasswordEmailService from './send-reset-password-email.service.js'
import UpdateResetGuidDal from '../../../dal/users/update-reset-guid.dal.js'

/**
 * Sends the reset password email to the user with the email address, if they have an account
 *
 * If an enabled account exists for the email address, the user is given a new reset GUID and sent an email with a link
 * to change their password.
 *
 * If there is no account, or the account is disabled, we do nothing, so no email is sent. The legacy IDM does the same.
 * The caller still shows the same check email page, so we do not reveal whether the account exists.
 *
 * The email is sent in the background so the user is not kept waiting on Notify.
 *
 * @param {string} email - The formatted email address the user entered
 */
export default async function resetPasswordService(email) {
  const user = await FetchUserByEmailDal(email)

  if (user?.enabled) {
    const resetGuid = await UpdateResetGuidDal(user.id)

    const notificationData = ResetPasswordNotificationPresenter(email, resetGuid)

    const notification = await CreateNotificationDal(notificationData)

    SendResetPasswordEmailService(notification)
  }
}
