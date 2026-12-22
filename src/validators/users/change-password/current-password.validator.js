/**
 * Validates data submitted for the '/users/change-password/{sessionId}/current-password' page
 *
 * @module CurrentPasswordValidator
 */

import Joi from 'water-abstraction-engine/wrappers/joi.wrapper.js'

const CHECK_PASSWORD_MESSAGE = 'Check your password'

/**
 * Validates data submitted for the '/users/change-password/{sessionId}/current-password' page
 *
 * The only check is that the submitted password matches the one saved against the user's account. A blank or missing
 * password does not match, so every failure is rejected with 'Check your password'.
 *
 * @param {object} payload - The payload from the request to be validated
 * @param {boolean} passwordMatches - Whether the submitted password matches the one saved against the user's account
 *
 * @returns {object} the result from calling Joi's schema.validate(). It will be an object with a `value:` property. If
 * any errors are found the `error:` property will also exist detailing what the issues were
 */
export default function currentPasswordValidator(payload, passwordMatches) {
  const schema = Joi.object({
    password: Joi.string().required().custom(_matches(passwordMatches)).messages({
      'any.required': CHECK_PASSWORD_MESSAGE,
      'password.incorrect': CHECK_PASSWORD_MESSAGE,
      'string.empty': CHECK_PASSWORD_MESSAGE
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
