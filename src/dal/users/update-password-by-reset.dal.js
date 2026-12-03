/**
 * Set a new password for the user with the given reset GUID
 * @module UpdatePasswordByResetDal
 */

import UserModel from 'water-abstraction-engine/models/user.model.js'

/**
 * Set a new password for the user with the given reset GUID
 *
 * The values match what legacy `updatePasswordWithGuid` saves. The password is hashed before it is saved.
 *
 * The reset GUID is cleared, so the link in the email the user followed to get here cannot be used again. The
 * `resetRequired` flag is cleared, because the user has now set their own password, and `badLogins` is reset to 0.
 *
 * If no external user has the reset GUID, nothing is updated.
 *
 * @param {string} resetGuid - The reset GUID from the emailed link
 * @param {string} password - The new password, in plain text
 */
export default async function updatePasswordByResetDal(resetGuid, password) {
  await UserModel.query()
    .patch({
      badLogins: 0,
      password: UserModel.generateHashedPassword(password),
      resetGuid: null,
      resetRequired: 0
    })
    .where('resetGuid', resetGuid)
    .where('application', 'water_vml')
}
