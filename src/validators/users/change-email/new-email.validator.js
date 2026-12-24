/**
 * Validates data submitted for the '/users/change-email/{sessionId}/new-email' page
 *
 * @module NewEmailValidator
 */

import Joi from 'water-abstraction-engine/wrappers/joi.wrapper.js'

const ENTER_EMAIL_MESSAGE = 'Enter your new email address'

/**
 * Validates data submitted for the '/users/change-email/{sessionId}/new-email' page
 *
 * The new email address must be valid, and different to the user's current one, ignoring case. The confirmed email
 * address must match it.
 *
 * @param {object} payload - The payload from the request to be validated
 * @param {string} currentEmail - The signed in user's current email address
 *
 * @returns {object} the result from calling Joi's schema.validate(). It will be an object with a `value:` property. If
 * any errors are found the `error:` property will also exist detailing what the issues were
 */
export default function newEmailValidator(payload, currentEmail) {
  const schema = Joi.object({
    confirmEmail: Joi.string().required().insensitive().valid(Joi.ref('email')).messages({
      '*': 'Confirm your new email address'
    }),
    email: Joi.string().required().email().insensitive().invalid(currentEmail).messages({
      'any.invalid': 'Enter a different email address to your current one',
      'any.required': ENTER_EMAIL_MESSAGE,
      'string.email': 'Enter an email address, like name@example.com',
      'string.empty': ENTER_EMAIL_MESSAGE
    })
  })

  return schema.validate(payload, { abortEarly: false })
}
