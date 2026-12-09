/**
 * Fetches a licence for the given licence reference with the data needed to determine if it has ended or is already
 * registered, its licence holder, its address and its licence document header
 *
 * @module FetchLicenceDal
 */

import LicenceModel from 'water-abstraction-engine/models/licence.model.js'
import UserVerificationModel from 'water-abstraction-engine/models/user-verification.model.js'

/**
 * Fetches a licence for the given licence reference with the data needed to determine if it has ended or is already
 * registered, its licence holder, its address and its licence document header
 *
 * The licence holder and address are taken from the licence's current licence version. The licence document header is
 * needed because user verifications are linked to it in the `crm` schema rather than the licence itself. If its
 * `companyEntityId` is set the licence has already been registered to a company, and `registeredUserId` is the ID of
 * the user whose verification was verified to register it.
 *
 * @param {string} licenceRef - The licence reference to fetch
 *
 * @returns {Promise<object>} The licence with the data needed to determine if it has ended (expiredDate,
 * lapsedDate, revokedDate), plus its current licence version with the company and address, and its licence document
 * header ID, company entity ID and registered user ID
 */
export default async function fetchLicenceDal(licenceRef) {
  return LicenceModel.query()
    .where('licenceRef', licenceRef)
    .select('id', 'licenceRef')
    .modify('ended')
    .modify('licenceHolder')
    .withGraphFetched('licenceVersions.address')
    .modifyGraph('licenceVersions.address', (addressBuilder) => {
      addressBuilder.select([
        'address1',
        'address2',
        'address3',
        'address4',
        'address5',
        'address6',
        'country',
        'id',
        'postcode'
      ])
    })
    .withGraphFetched('licenceDocumentHeader')
    .modifyGraph('licenceDocumentHeader', (licenceDocumentHeaderBuilder) => {
      licenceDocumentHeaderBuilder.select(['companyEntityId', 'id', _registeredUserId()])
    })
    .first()
}

function _registeredUserId() {
  return UserVerificationModel.query()
    .select('userVerifications.userId')
    .innerJoin('userVerificationDocuments', 'userVerificationDocuments.userVerificationId', 'userVerifications.id')
    .whereColumn('userVerificationDocuments.licenceDocumentHeaderId', 'licenceDocumentHeaders.id')
    .whereNotNull('userVerifications.verifiedAt')
    .orderBy('userVerifications.verifiedAt', 'desc')
    .limit(1)
    .as('registeredUserId')
}
