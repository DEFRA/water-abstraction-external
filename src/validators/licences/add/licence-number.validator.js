/**
 * Validates data submitted for the '/licences/add/{sessionId}/licence-number' page
 *
 * @module LicenceNumberValidator
 */

import Joi from 'water-abstraction-engine/wrappers/joi.wrapper.js'
import { isFalse } from 'water-abstraction-engine/validators/helpers/is-false.validator.js'

const ENTER_A_LICENCE_NUMBER_ERROR = 'Enter a licence number'

// The legacy service split what was entered on spaces, new lines, tabs, commas and semicolons to allow more than one
// licence number to be added at once. None of these can appear in a licence number, so we use them to detect when more
// than one has been entered.
const MULTIPLE_LICENCES_PATTERN = /[\s,;]/

/**
 * Validates data submitted for the '/licences/add/{sessionId}/licence-number' page
 *
 * @param {object} payload - The payload from the request to be validated
 * @param {object|null} licence - the licence if it exists
 * @param {string} userId - The UUID of the user adding the licence
 *
 * @returns {object} the result from calling Joi's schema.validate(). It will be an object with a `value:` property. If
 * any errors are found the `error:` property will also exist detailing what the issues were
 */
export default function licenceNumberValidator(payload, licence, userId) {
  const multipleLicences = MULTIPLE_LICENCES_PATTERN.test(payload.licenceRef ?? '')
  const licenceExists = !!licence
  const licenceHasEnded = licence?.$ended() ?? false
  const licenceRegistered = !!licence?.licenceDocumentHeader?.companyEntityId
  const registeredUserId = licence?.licenceDocumentHeader?.registeredUserId
  const licenceRegisteredToUser = licenceRegistered && !!registeredUserId && registeredUserId === userId

  const schema = Joi.object({
    licenceRef: Joi.string()
      .required()
      .custom(isFalse(multipleLicences, 'multipleLicences'))
      .custom(isFalse(!licenceExists, 'invalidLicence'))
      .custom(isFalse(licenceHasEnded, 'licenceEnded'))
      .custom(isFalse(licenceRegisteredToUser, 'licenceRegisteredToUser'))
      .custom(isFalse(licenceRegistered && !licenceRegisteredToUser, 'licenceRegistered'))
      .messages({
        'any.required': ENTER_A_LICENCE_NUMBER_ERROR,
        invalidLicence: 'Licence could not be found',
        licenceEnded: 'The licence has ended',
        licenceRegistered: 'The licence has already been registered',
        licenceRegisteredToUser: 'The licence is already registered to your account',
        multipleLicences: 'Enter one licence number',
        'string.empty': ENTER_A_LICENCE_NUMBER_ERROR
      })
  })

  return schema.validate(payload, { abortEarly: false })
}
