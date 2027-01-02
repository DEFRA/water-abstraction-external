// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import LicenceDocumentHeaderHelper from 'water-abstraction-engine/test/helpers/licence-document-header.helper.js'
import LicenceDocumentHeaderModel from 'water-abstraction-engine/models/licence-document-header.model.js'
import UserVerificationDocumentHelper from 'water-abstraction-engine/test/helpers/user-verification-document.helper.js'
import UserVerificationDocumentModel from 'water-abstraction-engine/models/user-verification-document.model.js'
import UserVerificationHelper from 'water-abstraction-engine/test/helpers/user-verification.helper.js'
import UserVerificationModel from 'water-abstraction-engine/models/user-verification.model.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import RegisterVerifiedLicencesDal from '../../../../src/dal/licences/register/register-verified-licences.dal.js'

describe('Licences - Register - Register Verified Licences DAL', () => {
  const date = new Date('2026-12-11T10:00:00.000Z')

  let companyEntityId
  let licenceDocumentHeader
  let otherCompanyEntityId
  let registeredLicenceDocumentHeader
  let unrelatedLicenceDocumentHeader
  let userVerification

  beforeEach(async () => {
    companyEntityId = generateUUID()
    otherCompanyEntityId = generateUUID()

    userVerification = await UserVerificationHelper.add({ companyEntityId, userId: null })

    licenceDocumentHeader = await LicenceDocumentHeaderHelper.add({ companyEntityId: null })
    registeredLicenceDocumentHeader = await LicenceDocumentHeaderHelper.add({ companyEntityId: otherCompanyEntityId })
    unrelatedLicenceDocumentHeader = await LicenceDocumentHeaderHelper.add({ companyEntityId: null })

    await UserVerificationDocumentHelper.add({
      licenceDocumentHeaderId: licenceDocumentHeader.id,
      userVerificationId: userVerification.id
    })
    await UserVerificationDocumentHelper.add({
      licenceDocumentHeaderId: registeredLicenceDocumentHeader.id,
      userVerificationId: userVerification.id
    })

    vi.useFakeTimers({ now: date, toFake: ['Date'] })
  })

  afterEach(async () => {
    vi.useRealTimers()

    await UserVerificationDocumentModel.query().delete().where('userVerificationId', userVerification.id)
    await LicenceDocumentHeaderModel.query()
      .delete()
      .whereIn('id', [licenceDocumentHeader.id, registeredLicenceDocumentHeader.id, unrelatedLicenceDocumentHeader.id])
    await userVerification.$query().delete()
  })

  describe('when called', () => {
    it('links the user verification licence document headers to the company', async () => {
      await RegisterVerifiedLicencesDal(userVerification.id, companyEntityId)

      const result = await LicenceDocumentHeaderModel.query().findById(licenceDocumentHeader.id)

      expect(result.companyEntityId).toEqual(companyEntityId)
    })

    it('updates when the user verification licence document headers were last changed', async () => {
      await RegisterVerifiedLicencesDal(userVerification.id, companyEntityId)

      const result = await LicenceDocumentHeaderModel.query().findById(licenceDocumentHeader.id)

      expect(result.updatedAt).toEqual(date)
    })

    it('does not change licence document headers already linked to a company', async () => {
      await RegisterVerifiedLicencesDal(userVerification.id, companyEntityId)

      const result = await LicenceDocumentHeaderModel.query().findById(registeredLicenceDocumentHeader.id)

      expect(result.companyEntityId).toEqual(otherCompanyEntityId)
    })

    it('does not change licence document headers not linked to the user verification', async () => {
      await RegisterVerifiedLicencesDal(userVerification.id, companyEntityId)

      const result = await LicenceDocumentHeaderModel.query().findById(unrelatedLicenceDocumentHeader.id)

      expect(result.companyEntityId).toBeNull()
    })

    it('marks the user verification as verified', async () => {
      await RegisterVerifiedLicencesDal(userVerification.id, companyEntityId)

      const result = await UserVerificationModel.query().findById(userVerification.id)

      expect(result.verifiedAt).toEqual(date)
    })
  })
})
