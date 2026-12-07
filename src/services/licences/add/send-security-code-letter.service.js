/**
 * Sends the security code letter and records the result against its notification
 * @module SendSecurityCodeLetterService
 */

import CreateLetterRequest from 'water-abstraction-engine/requests/notify/create-letter.request.js'
import NotifyUpdatePresenter from 'water-abstraction-engine/presenters/notifications/notify-update.presenter.js'
import UpdateNotificationDal from 'water-abstraction-engine/dal/notifications/update-notification.dal.js'

/**
 * Sends the security code letter and records the result against its notification
 *
 * The result of the request to Notify is saved to the notification. Checking whether the letter was delivered is left
 * to the system notification status job, which picks up all pending notifications. Any errors are logged rather than
 * thrown.
 *
 * @param {object} notification - The notification linked to the letter to be sent
 */
export default async function sendSecurityCodeLetterService(notification) {
  try {
    const { personalisation, templateId } = notification

    const notifyResult = await CreateLetterRequest(templateId, { personalisation })

    const sendResult = NotifyUpdatePresenter(notifyResult)

    await UpdateNotificationDal(notification, sendResult)
  } catch (error) {
    globalThis.GlobalNotifier.omfg(
      'Failed when trying to send add licence security code letter',
      { notification },
      error
    )
  }
}
