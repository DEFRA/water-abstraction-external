/**
 * Processes a verified user verification, registering its licences to the user's company once created
 * @module ProcessUserVerificationService
 */

import CreatePrimaryEntitiesDal from '../../../dal/licences/register/create-primary-entities.dal.js'
import DeterminePrimaryCompanyEntityDal from '../../../dal/licences/register/determine-primary-company-entity.dal.js'
import RegisterVerifiedLicencesDal from '../../../dal/licences/register/register-verified-licences.dal.js'

/**
 * Processes a verified user verification, registering its licences to the user's company once created
 *
 * As we've yet to take over the whole of the external legacy service we have to continue to do things in a way that
 * ensures we don't break it. One of these is how it handles registering a licence.
 *
 * When a user creates an account in the service, two records are added:
 *
 * - `crm.entity` (`LicenceEntityModel`) Holds the email and a type ('individual')
 * - `idm.users` (`UserModel`) Holds email, password, values to support password resets etc, and the `crm.entity` ID
 *
 * The final step is when they submit the security code we've sent them. The service sets `company_entity_id` on the
 * `crm.document_header` (`LicenceDocumentHeaderModel`) for the licences linked to the `crm.verification`
 * (`UserVerificationModel`).
 *
 * Then, whenever the user subsequently logs in, the company entity ID is the company ID that gets assigned to the auth
 * session (see `src/services/plugins/auth.service.js`).
 *
 * When a user adds another licence, there are two possible scenarios:
 *
 * - The new licence has the same licence holder name as their first
 * - The new licence has a different licence holder name
 *
 * In the first scenario, no security code is sent out. In the second, it does still send the code. But neither create
 * any new records. The new licence is linked to the user's existing company entity ID.
 *
 * We're tweaking things in the migration. Because of the number of orphaned `crm.entity` and `crm.entity_role` records,
 * we're not going to create them until the user submits the security code. But we also need to handle the journey being
 * used for adding additional licences.
 *
 * This service is called once we have found the matching user verification, and verified it.
 *
 * If the user verification contains a company entity ID, it means:
 *
 * - We are dealing with a legacy verification where the company entity has already been created
 * - This is a request to add an additional licence. Again, the company entity has already been created
 *
 * The only step needed is to link the new licences to the existing company entity ID.
 *
 * If the user verification does not contain a company entity ID, it means:
 *
 * - We are dealing with a migrated (new) user verification
 * - This is the user's first licence
 *
 * In this case we need to create the appropriate company `LicenceEntity` and primary user `LicenceEntityRole` records.
 * _Then_ we link the newly created company entity to the licences.
 *
 * @param {module:UserVerificationModel} userVerification - The verified user verification linked to the licences to be
 * registered
 * @param {string} userId - The UUID of the user who submitted the verified security code
 */
export default async function processUserVerificationService(userVerification, userId) {
  const companyEntityId = await _determineCompanyEntityId(userVerification, userId)

  await RegisterVerifiedLicencesDal(userVerification.id, companyEntityId)
}

async function _determineCompanyEntityId(userVerification, userId) {
  const { companyEntityId } = userVerification

  if (companyEntityId) {
    return companyEntityId
  }

  const existingCompanyEntityId = await DeterminePrimaryCompanyEntityDal(userId)

  if (existingCompanyEntityId) {
    return existingCompanyEntityId
  }

  return CreatePrimaryEntitiesDal(userVerification)
}
