/**
 * Routes for the /users/current-password endpoints
 *
 * @module UsersCurrentPasswordRoutes
 */

import { submitCurrentPassword, viewCurrentPassword } from '../../controllers/users/current-password.controller.js'

export default [
  {
    handler: viewCurrentPassword,
    method: 'GET',
    path: '/users/current-password/{sessionId}'
  },
  {
    handler: submitCurrentPassword,
    method: 'POST',
    path: '/users/current-password/{sessionId}'
  }
]
