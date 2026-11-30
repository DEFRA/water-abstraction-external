/**
 * Creates an external user account for the email address, or handles an account that already exists
 * @module CreateAccountService
 */

import CreateNotificationDal from '../../../dal/notifications/create-notification.dal.js'
import CreateUserDal from '../../../dal/users/create-user.dal.js'
import ExistingUserNotificationPresenter from '../../../presenters/users/register/existing-user-notification.presenter.js'
import FetchUserByEmailDal from '../../../dal/users/fetch-user-by-email.dal.js'
import NewUserNotificationPresenter from '../../../presenters/users/register/new-user-notification.presenter.js'
import SendResetPasswordEmailService from './send-reset-password-email.service.js'
import SendVerificationEmailService from './send-verification-email.service.js'
import UpdateResetGuidDal from '../../../dal/users/update-reset-guid.dal.js'

/**
 * Creates an external user account for the email address, or handles an account that already exists
 *
 * If an account already exists for the email address and the user has signed in before, they are given a new reset GUID
 * and sent an email with links to sign in or reset their password.
 *
 * If the account exists but the user has never signed in, they have not finished creating their account (they have not
 * set a password). They are given a new reset GUID and sent the verification email again, so they can set one.
 *
 * Otherwise, the user is created and sent an email with the link to set up their account.
 *
 * If the existing account is disabled we do nothing, so no email is sent. The legacy IDM also refuses to send to a
 * disabled user. The caller still shows the same check email page, so we do not reveal that the account exists.
 *
 * The emails are sent in the background so the user is not kept waiting on Notify.
 *
 * @param {string} email - The formatted email address the user registered with
 */
export default async function createAccountService(email) {
  const existingUser = await FetchUserByEmailDal(email)

  if (!existingUser) {
    await _newUser(email)
  } else if (existingUser.enabled && existingUser.lastLogin) {
    await _existingUser(existingUser, email)
  } else if (existingUser.enabled) {
    await _existingUserNeverSignedIn(existingUser, email)
  }
}

async function _existingUser(existingUser, email) {
  const resetGuid = await UpdateResetGuidDal(existingUser.id)

  const notificationData = ExistingUserNotificationPresenter(email, resetGuid)

  const notification = await CreateNotificationDal(notificationData)

  SendResetPasswordEmailService(notification)
}

async function _existingUserNeverSignedIn(existingUser, email) {
  const resetGuid = await UpdateResetGuidDal(existingUser.id)

  const notificationData = NewUserNotificationPresenter(email, resetGuid)

  const notification = await CreateNotificationDal(notificationData)

  SendVerificationEmailService(notification)
}

async function _newUser(email) {
  const user = await CreateUserDal(email)

  const notificationData = NewUserNotificationPresenter(email, user.resetGuid)

  const notification = await CreateNotificationDal(notificationData)

  SendVerificationEmailService(notification)
}
