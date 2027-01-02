/**
 * Determines the primary company entity Id for the given user ID
 * @module DeterminePrimaryCompanyEntityDal
 */

import LicenceEntityRoleModel from 'water-abstraction-engine/models/licence-entity-role.model.js'

/**
 * Determines the primary company entity Id for the given user ID
 *
 * When a user first creates an account on the service, it creates both a 'User' record and a 'LicenceEntity' record.
 * The 'User' record holds the link to the licence entity.
 *
 * When a user registers their first licence, the service creates a company 'LicenceEntity' with the name of the
 * licence's licence holder. It then creates a 'LicenceEntityRole' record with the role 'primary_user' linked to
 * both the user's licence entity record and the newly created company 'LicenceEntity' record.
 *
 * > This was not our design! We're forced to work with the legacy design until the whole service is migrated!
 *
 * They can add more licences and these don't have to be linked to the same licence holder. But when they are added
 * they _will_ be linked to that first company entity. That's how the service knows which licences a user is the
 * 'primary user' for.
 *
 * @param {string} userId - The user ID of the user whose primary company entity is being determined
 *
 * @returns {Promise<string|undefined>} The primary company entity ID for the user, if found
 */
export default async function determinePrimaryCompanyEntityDal(userId) {
  const result = await LicenceEntityRoleModel.query()
    .select(['licenceEntityRoles.companyEntityId', 'licenceEntityRoles.id'])
    .innerJoin('users', 'users.licenceEntityId', 'licenceEntityRoles.licenceEntityId')
    .where('users.id', userId)
    .where('licenceEntityRoles.role', 'primary_user')
    .limit(1)
    .first()

  return result?.companyEntityId
}
