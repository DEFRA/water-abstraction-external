/**
 * Completes a user verification, registering its licences to the user's company
 * @module RegisterVerifiedLicencesDal
 */

import LicenceDocumentHeaderModel from 'water-abstraction-engine/models/licence-document-header.model.js'
import UserVerificationDocumentModel from 'water-abstraction-engine/models/user-verification-document.model.js'
import UserVerificationModel from 'water-abstraction-engine/models/user-verification.model.js'
import { timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Completes a user verification, registering its licences to the user's company
 *
 * Matches what legacy `verify()` did. The licence document headers linked to the verification are linked to the
 * verification's company, unless they are already linked to a company. The verification is then marked as verified.
 * Both are done in one transaction so we never leave a licence registered against an unverified verification.
 *
 * @param {string} userVerificationId - The UUID of the user verification
 * @param {string} companyEntityId - The UUID of the "company" entity the user is the primary user for
 */
export default async function registerVerifiedLicencesDal(userVerificationId, companyEntityId) {
  const timestamp = timestampForPostgres()

  await UserVerificationModel.transaction(async (trx) => {
    await LicenceDocumentHeaderModel.query(trx)
      .patch({ companyEntityId, updatedAt: timestamp })
      .whereIn(
        'id',
        UserVerificationDocumentModel.query(trx)
          .select('licenceDocumentHeaderId')
          .where('userVerificationId', userVerificationId)
      )
      .whereNull('companyEntityId')

    await UserVerificationModel.query(trx).findById(userVerificationId).patch({ verifiedAt: timestamp })
  })
}
