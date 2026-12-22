/**
 * Records a bad login for the user, and locks their account if they have reached the maximum
 * @module RecordBadLoginService
 */

import CreateNotificationDal from '../../dal/notifications/create-notification.dal.js'
import IncrementBadLoginsDal from '../../dal/users/increment-bad-logins.dal.js'
import LockUserDal from '../../dal/users/lock-user.dal.js'
import PasswordLockedNotificationPresenter from '../../presenters/users/password-locked-notification.presenter.js'
import SendPasswordLockedEmailService from './send-password-locked-email.service.js'

const MAX_BAD_LOGINS = 10

/**
 * Records a bad login for the user, and locks their account if they have reached the maximum
 *
 * The user's bad logins are incremented. On the tenth, as legacy does, the account is locked: the user's password is
 * voided, they are given a new reset GUID and they are sent an email with a link to reset their password.
 *
 * The email is sent in the background so the user is not kept waiting on Notify.
 *
 * @param {string} userId - The UUID of the user
 * @param {string} email - The email address of the user
 *
 * @returns {Promise<boolean>} true if the account was locked, otherwise false
 */
export default async function recordBadLoginService(userId, email) {
  const { badLogins } = await IncrementBadLoginsDal(userId)

  const locked = badLogins === MAX_BAD_LOGINS

  if (locked) {
    const resetGuid = await LockUserDal(userId)

    const notificationData = PasswordLockedNotificationPresenter(email, resetGuid)

    const notification = await CreateNotificationDal(notificationData)

    SendPasswordLockedEmailService(notification)
  }

  return locked
}
