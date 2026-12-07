/**
 * Fetches a licence for the given licence reference with the data needed to determine if it has ended, its licence
 * holder and its address
 *
 * @module FetchLicenceDal
 */

import LicenceModel from 'water-abstraction-engine/models/licence.model.js'

/**
 * Fetches a licence for the given licence reference with the data needed to determine if it has ended, its licence
 * holder and its address
 *
 * The licence holder and address are taken from the licence's current licence version.
 *
 * @param {string} licenceRef - The licence reference to fetch
 *
 * @returns {Promise<object>} The licence with the data needed to determine if it has ended (expiredDate,
 * lapsedDate, revokedDate), plus its current licence version with the company and address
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
    .first()
}
