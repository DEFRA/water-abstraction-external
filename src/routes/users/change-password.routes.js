/**
 * Routes for the /users/change-password endpoints
 *
 * @module UsersChangePasswordRoutes
 */

import {
  setup,
  submitCurrentPassword,
  submitNewPassword,
  viewCurrentPassword,
  viewNewPassword,
  viewSuccess
} from '../../controllers/users/change-password.controller.js'

export default [
  {
    handler: setup,
    method: 'GET',
    path: '/users/change-password/setup'
  },
  {
    handler: viewCurrentPassword,
    method: 'GET',
    path: '/users/change-password/{sessionId}/current-password'
  },
  {
    handler: submitCurrentPassword,
    method: 'POST',
    path: '/users/change-password/{sessionId}/current-password'
  },
  {
    handler: viewNewPassword,
    method: 'GET',
    path: '/users/change-password/{sessionId}/new-password'
  },
  {
    handler: submitNewPassword,
    method: 'POST',
    path: '/users/change-password/{sessionId}/new-password'
  },
  {
    handler: viewSuccess,
    method: 'GET',
    path: '/users/change-password/success'
  }
]
