/**
 * Validates data submitted for the '/licences/add/{sessionId}/fao' page
 *
 * @module FaoValidator
 */

import Joi from 'water-abstraction-engine/wrappers/joi.wrapper.js'
import { invalidStartCharacters } from 'water-abstraction-engine/validators/helpers/notify-address-line.validator.js'

/**
 * Validates data submitted for the '/licences/add/{sessionId}/fao' page
 *
 * The name or department is optional. The legacy service limited it to 32 characters, so we do the same. It is used in
 * the address of the security code letter we send via Notify, which rejects address lines that start with a special
 * character, so we reject those too.
 *
 * @param {object} payload - The payload from the request to be validated
 *
 * @returns {object} the result from calling Joi's schema.validate(). It will be an object with a `value:` property. If
 * any errors are found the `error:` property will also exist detailing what the issues were
 */
export default function faoValidator(payload) {
  const schema = Joi.object({
    fao: Joi.string().max(32).custom(_startCharacters).messages({
      'string.custom': 'Name and/or department cannot start with a special character',
      'string.max': 'Name and/or department must be 32 characters or less'
    })
  })

  return schema.validate(payload, { abortEarly: false })
}

function _startCharacters(value, helper) {
  if (invalidStartCharacters(value)) {
    return helper.error('string.custom')
  }
  return value
}
