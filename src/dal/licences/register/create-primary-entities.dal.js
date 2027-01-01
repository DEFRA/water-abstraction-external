/**
 * Creates the company licence entity and primary user licence entity role records for a first-time licence registration
 * @module CreatePrimaryEntitiesDal
 */

import LicenceEntityModel from 'water-abstraction-engine/models/licence-entity.model.js'
import LicenceEntityRoleModel from 'water-abstraction-engine/models/licence-entity-role.model.js'
import { generateUUID, timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'

import FetchPrimaryLicenceHolderDal from './fetch-primary-licence-holder.dal.js'

/**
 * Creates the company licence entity and primary user licence entity role records for a first-time licence registration
 *
 * When a user first creates an account on the service, it creates both a 'User' record and a 'LicenceEntity' record.
 * The 'User' record holds the link to the licence entity.
 *
 * When a user registers their first licence, the service needs to create a company 'LicenceEntity' with the name of the
 * licence's licence holder. Then it needs to create a 'LicenceEntityRole' record with the role 'primary_user' linked to
 * both the user's licence entity record and the newly created company 'LicenceEntity' record.
 *
 * > This was not our design! We're forced to work with the legacy design until the whole service is migrated!
 *
 * @param {module:UserVerificationModel} userVerification - The verified user verification linked to the licences to be
 * registered
 *
 * @returns {Promise<string>} The UUID of the newly created company licence entity
 */
export default async function createPrimaryEntitiesDal(userVerification) {
  const { id: userVerificationId, licenceEntityId } = userVerification

  const licenceHolder = await FetchPrimaryLicenceHolderDal(userVerificationId)

  const timestamp = timestampForPostgres()

  return LicenceEntityModel.transaction(async (trx) => {
    const companyEntity = await LicenceEntityModel.query(trx).insert({
      companyId: licenceHolder.companyId,
      createdAt: timestamp,
      id: generateUUID(),
      name: licenceHolder.name,
      type: 'company',
      updatedAt: timestamp
    })

    await LicenceEntityRoleModel.query(trx).insert({
      companyEntityId: companyEntity.id,
      createdAt: timestamp,
      id: generateUUID(),
      licenceEntityId,
      role: 'primary_user'
    })

    return companyEntity.id
  })
}
