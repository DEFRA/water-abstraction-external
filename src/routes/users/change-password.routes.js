/**
 * Routes for the /users/change-password endpoints
 *
 * @module UsersChangePasswordRoutes
 */

import { submitCurrentPassword, viewCurrentPassword } from '../../controllers/users/change-password.controller.js'

export default [
  {
    handler: viewCurrentPassword,
    method: 'GET',
    path: '/users/change-password/current-password'
  },
  {
    handler: submitCurrentPassword,
    method: 'POST',
    path: '/users/change-password/current-password'
  }
]
