/**
 * Validates data submitted for the '/users/change-password/{sessionId}/current-password' page
 *
 * @module CurrentPasswordValidator
 */

import Joi from 'water-abstraction-engine/wrappers/joi.wrapper.js'

import { MIN_LENGTH, SYMBOL_REGEX, UPPERCASE_REGEX } from '../../../lib/password-rules.lib.js'

const CHECK_PASSWORD_MESSAGE = 'Check your password'
const ENTER_PASSWORD_MESSAGE = 'Enter your password'

/**
 * Validates data submitted for the '/users/change-password/{sessionId}/current-password' page
 *
 * The rules match the legacy confirm password page. A blank password is rejected with 'Enter your password'. A
 * password that could not be valid, because it is too short or has no uppercase or symbol character, is rejected with
 * 'Check your password' before it is checked against the user's account. A password that does not match the one saved
 * against the user's account is also rejected with 'Check your password'.
 *
 * We have changed some legacy behaviour:
 *
 * - A request without a password fails with the same message as an empty one
 *
 * @param {object} payload - The payload from the request to be validated
 * @param {boolean} passwordMatches - Whether the submitted password matches the one saved against the user's account
 *
 * @returns {object} the result from calling Joi's schema.validate(). It will be an object with a `value:` property. If
 * any errors are found the `error:` property will also exist detailing what the issues were
 */
export default function currentPasswordValidator(payload, passwordMatches) {
  const schema = Joi.object({
    password: Joi.string()
      .required()
      .min(MIN_LENGTH)
      .pattern(UPPERCASE_REGEX)
      .pattern(SYMBOL_REGEX)
      .custom(_matches(passwordMatches))
      .messages({
        'any.required': ENTER_PASSWORD_MESSAGE,
        'password.incorrect': CHECK_PASSWORD_MESSAGE,
        'string.empty': ENTER_PASSWORD_MESSAGE,
        'string.min': CHECK_PASSWORD_MESSAGE,
        'string.pattern.base': CHECK_PASSWORD_MESSAGE
      })
  })

  return schema.validate(payload, { abortEarly: false })
}

function _matches(passwordMatches) {
  return function (value, helpers) {
    if (!passwordMatches) {
      return helpers.error('password.incorrect')
    }

    return value
  }
}
