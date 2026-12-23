/**
 * Validates data submitted for the '/users/change-email/{sessionId}/new-email' page
 *
 * @module NewEmailValidator
 */

import Joi from 'water-abstraction-engine/wrappers/joi.wrapper.js'

/**
 * Validates data submitted for the '/users/change-email/{sessionId}/new-email' page
 *
 * @param {object} payload - The payload from the request to be validated
 *
 * @returns {object} the result from calling Joi's schema.validate(). It will be an object with a `value:` property. If
 * any errors are found the `error:` property will also exist detailing what the issues were
 */
export default function newEmailValidator(payload) {
  const schema = Joi.object({
    placeholder: Joi.required()
  })

  return schema.validate(payload, { abortEarly: false })
}
