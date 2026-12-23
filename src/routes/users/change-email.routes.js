/**
 * Routes for the /users/change-email endpoints
 *
 * @module UsersChangeEmailRoutes
 */

import { setup, submitNewEmail, viewNewEmail } from '../../controllers/users/change-email.controller.js'

export default [
  {
    handler: setup,
    method: 'GET',
    path: '/users/change-email/setup'
  },
  {
    handler: viewNewEmail,
    method: 'GET',
    path: '/users/change-email/{sessionId}/new-email'
  },
  {
    handler: submitNewEmail,
    method: 'POST',
    path: '/users/change-email/{sessionId}/new-email'
  }
]
