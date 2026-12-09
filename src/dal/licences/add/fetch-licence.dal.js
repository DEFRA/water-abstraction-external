/**
 * Fetches a licence for the given licence reference with the data needed to determine if it has ended or is already
 * registered, its licence holder, its address and its primary user
 *
 * @module FetchLicenceDal
 */

import LicenceModel from 'water-abstraction-engine/models/licence.model.js'

/**
 * Fetches a licence for the given licence reference with the data needed to determine if it has ended or is already
 * registered, its licence holder, its address and its primary user
 *
 * The licence holder and address are taken from the licence's current licence version. If the licence has a primary
 * user (see `$primaryUser()`) it has already been registered.
 *
 * @param {string} licenceRef - The licence reference to fetch
 *
 * @returns {Promise<object>} The licence with the data needed to determine if it has ended (expiredDate,
 * lapsedDate, revokedDate), plus its current licence version with the company and address, and its licence document
 * header with the primary user
 */
export default async function fetchLicenceDal(licenceRef) {
  return LicenceModel.query()
    .where('licenceRef', licenceRef)
    .select('id', 'licenceRef')
    .modify('ended')
    .modify('licenceHolder')
    .modify('primaryUser')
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
