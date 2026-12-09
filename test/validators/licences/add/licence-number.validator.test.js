// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import LicenceModel from 'water-abstraction-engine/models/licence.model.js'
import { yesterday } from 'water-abstraction-engine/test/general.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import LicenceNumberValidator from '../../../../src/validators/licences/add/licence-number.validator.js'

describe('Licences - Add - Licence Number Validator', () => {
  let licence
  let payload

  beforeEach(() => {
    licence = LicenceModel.fromJson({ expiredDate: null, lapsedDate: null, licenceRef: '01/123', revokedDate: null })

    payload = { licenceRef: '01/123' }
  })

  describe('when called with valid data', () => {
    it('returns with no errors', () => {
      const result = LicenceNumberValidator(payload, licence)

      expect(result.value).toEqual({ licenceRef: '01/123' })
      expect(result.error).toBeUndefined()
    })
  })

  describe('when called with invalid data', () => {
    describe('because the licence number is not present', () => {
      beforeEach(() => {
        payload = {}
        licence = undefined
      })

      it('returns with errors', () => {
        const result = LicenceNumberValidator(payload, licence)

        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Enter a licence number')
      })
    })

    describe('because more than one licence number has been entered', () => {
      beforeEach(() => {
        licence = undefined
      })

      it.each([
        ['spaces', '01/123 01/456'],
        ['commas', '01/123,01/456'],
        ['commas and spaces', '01/123, 01/456'],
        ['semicolons', '01/123;01/456'],
        ['tabs', '01/123\t01/456'],
        ['new lines', '01/123\n01/456'],
        ['carriage returns', '01/123\r\n01/456']
      ])('separated by %s returns with errors', (_separator, licenceRef) => {
        const result = LicenceNumberValidator({ licenceRef }, licence)

        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Enter one licence number')
      })
    })

    describe('because the licence number was not found', () => {
      beforeEach(() => {
        licence = undefined
      })

      it('returns with errors', () => {
        const result = LicenceNumberValidator(payload, licence)

        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Licence could not be found')
      })
    })

    describe('because the licence has ended', () => {
      beforeEach(() => {
        licence.expiredDate = yesterday()
      })

      it('returns with errors', () => {
        const result = LicenceNumberValidator(payload, licence)

        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('The licence has ended')
      })
    })

    describe('because the licence has already been registered', () => {
      beforeEach(() => {
        licence = LicenceModel.fromJson({
          ...licence,
          licenceDocumentHeader: {
            id: generateUUID(),
            licenceEntityRoles: [
              { id: generateUUID(), licenceEntity: { id: generateUUID(), user: { id: generateUUID() } } }
            ]
          }
        })
      })

      it('returns with errors', () => {
        const result = LicenceNumberValidator(payload, licence)

        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('The licence has already been registered')
      })
    })

    describe('because the licence has already been registered to the user', () => {
      let userId

      beforeEach(() => {
        userId = generateUUID()

        licence = LicenceModel.fromJson({
          ...licence,
          licenceDocumentHeader: {
            id: generateUUID(),
            licenceEntityRoles: [{ id: generateUUID(), licenceEntity: { id: generateUUID(), user: { id: userId } } }]
          }
        })
      })

      it('returns with errors', () => {
        const result = LicenceNumberValidator(payload, licence, userId)

        expect(result.error).toBeDefined()
        expect(result.error.details).toHaveLength(1)
        expect(result.error.details[0].message).toEqual('The licence is already registered to your account')
      })
    })
  })
})
