/**
 * Sends the password locked email to the user and records the result against the notification
 * @module SendPasswordLockedEmailService
 */

import CreateEmailRequest from 'water-abstraction-engine/requests/notify/create-email.request.js'
import NotifyUpdatePresenter from 'water-abstraction-engine/presenters/notifications/notify-update.presenter.js'
import UpdateNotificationDal from 'water-abstraction-engine/dal/notifications/update-notification.dal.js'
import { NOTIFY_TEMPLATES } from 'water-abstraction-engine/lib/notify-templates.lib.js'

/**
 * Sends the password locked email to the user and records the result against the notification
 *
 * @param {object} notification - The notification to send
 */
export default async function sendPasswordLockedEmailService(notification) {
  try {
    const { personalisation, recipient } = notification

    const notifyResult = await CreateEmailRequest(NOTIFY_TEMPLATES.users.passwordLockedEmail, recipient, {
      personalisation
    })

    const sendResult = NotifyUpdatePresenter(notifyResult)

    await UpdateNotificationDal(notification, sendResult)
  } catch (error) {
    globalThis.GlobalNotifier.omfg(
      'Failed when trying to send external user password locked email',
      { notification },
      error
    )
  }
}
