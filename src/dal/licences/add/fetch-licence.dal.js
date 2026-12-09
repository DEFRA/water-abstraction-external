/**
 * Fetches a licence for the given licence reference with the data needed to determine if it has ended or is already
 * registered, its licence holder, its address and its licence document header
 *
 * @module FetchLicenceDal
 */

import LicenceModel from 'water-abstraction-engine/models/licence.model.js'

/**
 * Fetches a licence for the given licence reference with the data needed to determine if it has ended or is already
 * registered, its licence holder, its address and its licence document header
 *
 * The licence holder and address are taken from the licence's current licence version. The licence document header is
 * needed because user verifications are linked to it in the `crm` schema rather than the licence itself. If its
 * `companyEntityId` is set the licence has already been registered to a company.
 *
 * @param {string} licenceRef - The licence reference to fetch
 *
 * @returns {Promise<object>} The licence with the data needed to determine if it has ended (expiredDate,
 * lapsedDate, revokedDate), plus its current licence version with the company and address, and its licence document
 * header ID and company entity ID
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
      licenceDocumentHeaderBuilder.select(['companyEntityId', 'id'])
    })
    .first()
}
