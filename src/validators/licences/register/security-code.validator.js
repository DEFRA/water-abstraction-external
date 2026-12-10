/**
 * Validates data submitted for the '/licences/register/security-code' page
 *
 * @module SecurityCodeValidator
 */

import Joi from 'water-abstraction-engine/wrappers/joi.wrapper.js'

const CHECK_SECURITY_CODE_ERROR = 'Check the number you have entered is correct'
const SECURITY_CODE_LENGTH = 5

/**
 * Validates data submitted for the '/licences/register/security-code' page
 *
 * The legacy service showed the same error whatever was wrong with the security code, so we do the same.
 *
 * @param {object} payload - The payload from the request to be validated
 *
 * @returns {object} the result from calling Joi's schema.validate(). It will be an object with a `value:` property. If
 * any errors are found the `error:` property will also exist detailing what the issues were
 */
export default function securityCodeValidator(payload) {
  const schema = Joi.object({
    securityCode: Joi.string().required().length(SECURITY_CODE_LENGTH).messages({
      'any.required': CHECK_SECURITY_CODE_ERROR,
      'string.empty': CHECK_SECURITY_CODE_ERROR,
      'string.length': CHECK_SECURITY_CODE_ERROR
    })
  })

  return schema.validate(payload, { abortEarly: false })
}
