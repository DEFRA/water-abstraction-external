/**
 * Fetches the user's outstanding legacy user verification for the given security code
 * @module FetchLegacyUserVerificationDal
 */

import LicenceEntityRoleModel from 'water-abstraction-engine/models/licence-entity-role.model.js'
import UserVerificationModel from 'water-abstraction-engine/models/user-verification.model.js'

/**
 * Fetches the user's outstanding legacy user verification for the given security code
 *
 * Legacy user verifications were created by the legacy service. They have no `userId`, and are instead linked to the
 * user's licence entity and the "company" entity the user is the primary user for. We match on both, as the legacy
 * service did, because security codes are short and not unique.
 *
 * @param {string} licenceEntityId - The UUID of the user's licence entity
 * @param {string} verificationCode - The security code entered by the user
 *
 * @returns {Promise<object|undefined>} The matching legacy user verification, if there is one
 */
export default async function fetchLegacyUserVerificationDal(licenceEntityId, verificationCode) {
  return UserVerificationModel.query()
    .select(['companyEntityId', 'id'])
    .where('licenceEntityId', licenceEntityId)
    .where('verificationCode', verificationCode)
    .where('verificationMethod', 'post')
    .whereNull('userId')
    .whereNull('verifiedAt')
    .whereExists(
      LicenceEntityRoleModel.query()
        .whereColumn('licenceEntityRoles.companyEntityId', 'userVerifications.companyEntityId')
        .where('licenceEntityRoles.licenceEntityId', licenceEntityId)
        .where('licenceEntityRoles.role', 'primary_user')
    )
    .first()
}
