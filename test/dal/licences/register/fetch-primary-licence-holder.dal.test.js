// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import CompanyHelper from 'water-abstraction-engine/test/helpers/company.helper.js'
import LicenceDocumentHeaderHelper from 'water-abstraction-engine/test/helpers/licence-document-header.helper.js'
import LicenceHelper from 'water-abstraction-engine/test/helpers/licence.helper.js'
import LicenceVersionHelper from 'water-abstraction-engine/test/helpers/licence-version.helper.js'
import LicenceVersionModel from 'water-abstraction-engine/models/licence-version.model.js'
import UserVerificationDocumentHelper from 'water-abstraction-engine/test/helpers/user-verification-document.helper.js'
import UserVerificationDocumentModel from 'water-abstraction-engine/models/user-verification-document.model.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FetchPrimaryLicenceHolderDal from '../../../../src/dal/licences/register/fetch-primary-licence-holder.dal.js'

describe('Licences - Register - Fetch Primary Licence Holder DAL', () => {
  let companies
  let expectedCompany
  let licenceDocumentHeaders
  let licences
  let userVerificationId

  beforeEach(async () => {
    userVerificationId = generateUUID()

    // The DAL only considers the first licence document header (ordered by ID) linked to the user verification. So, we
    // create both then use their IDs to work out which licence is 'first' and which is not
    licenceDocumentHeaders = [await LicenceDocumentHeaderHelper.add(), await LicenceDocumentHeaderHelper.add()]
    licenceDocumentHeaders.sort((a, b) => {
      return a.id.localeCompare(b.id)
    })

    const [firstHeader, secondHeader] = licenceDocumentHeaders

    for (const header of licenceDocumentHeaders) {
      await UserVerificationDocumentHelper.add({ licenceDocumentHeaderId: header.id, userVerificationId })
    }

    const firstLicence = await LicenceHelper.add({ licenceRef: firstHeader.licenceRef })
    const secondLicence = await LicenceHelper.add({ licenceRef: secondHeader.licenceRef })

    licences = [firstLicence, secondLicence]

    // Companies for the first licence's versions. Only 'expectedCompany' is the holder from its latest version that has
    // started. The rest should be ignored
    expectedCompany = await CompanyHelper.add({ name: 'Expected Holder Ltd' })
    const supersededCompany = await CompanyHelper.add({ name: 'Superseded Holder Ltd' })
    const futureCompany = await CompanyHelper.add({ name: 'Future Holder Ltd' })
    const secondLicenceCompany = await CompanyHelper.add({ name: 'Second Licence Holder Ltd' })

    companies = [expectedCompany, supersededCompany, futureCompany, secondLicenceCompany]

    await LicenceVersionHelper.add({
      companyId: supersededCompany.id,
      increment: 2,
      issue: 1,
      licenceId: firstLicence.id
    })
    await LicenceVersionHelper.add({
      companyId: expectedCompany.id,
      increment: 1,
      issue: 2,
      licenceId: firstLicence.id
    })
    await LicenceVersionHelper.add({
      companyId: futureCompany.id,
      increment: 1,
      issue: 3,
      licenceId: firstLicence.id,
      startDate: new Date('2999-01-01')
    })
    await LicenceVersionHelper.add({
      companyId: secondLicenceCompany.id,
      increment: 1,
      issue: 1,
      licenceId: secondLicence.id
    })
  })

  afterEach(async () => {
    await UserVerificationDocumentModel.query().delete().where('userVerificationId', userVerificationId)

    for (const licence of licences) {
      await LicenceVersionModel.query().delete().where('licenceId', licence.id)
      await licence.$query().delete()
    }

    for (const licenceDocumentHeader of licenceDocumentHeaders) {
      await licenceDocumentHeader.$query().delete()
    }

    for (const company of companies) {
      await company.$query().delete()
    }
  })

  describe('when called', () => {
    it('returns the holder of the first licence verified by the user, from its "current" licence version', async () => {
      const result = await FetchPrimaryLicenceHolderDal(userVerificationId)

      expect(result).toEqual({ companyId: expectedCompany.id, name: 'Expected Holder Ltd' })
    })
  })
})
