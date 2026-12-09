/**
 * Validates data submitted for the '/licences/add/{sessionId}/licence-number' page
 *
 * @module LicenceNumberValidator
 */

import Joi from 'water-abstraction-engine/wrappers/joi.wrapper.js'

const ENTER_A_LICENCE_NUMBER_ERROR = 'Enter a licence number'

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
  const schema = Joi.object({
    licenceRef: Joi.string()
      .required()
      .custom(_multipleLicences)
      .custom(_exists(licence))
      .custom(_ended(licence))
      .custom(_registered(licence, userId))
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

function _ended(licence) {
  return function (value, helpers) {
    if (licence?.$ended()) {
      return helpers.error('licenceEnded')
    }

    return value
  }
}

function _exists(licence) {
  return function (value, helpers) {
    if (!licence) {
      return helpers.error('invalidLicence')
    }

    return value
  }
}

function _multipleLicences(value, helpers) {
  // The legacy service split what was entered on spaces, new lines, tabs, commas and semicolons to allow more than one
  // licence number to be added at once. None of these can appear in a licence number, so we use them to detect when
  // more than one has been entered.
  const multipleLicencesPattern = /[\s,;]/

  if (multipleLicencesPattern.test(value)) {
    return helpers.error('multipleLicences')
  }

  return value
}

function _registered(licence, userId) {
  return function (value, helpers) {
    const companyEntityId = licence?.licenceDocumentHeader?.companyEntityId
    const registeredUserId = licence?.licenceDocumentHeader?.registeredUserId

    if (!companyEntityId) {
      return value
    } else if (registeredUserId && registeredUserId === userId) {
      return helpers.error('licenceRegisteredToUser')
    } else {
      return helpers.error('licenceRegistered')
    }
  }
}
