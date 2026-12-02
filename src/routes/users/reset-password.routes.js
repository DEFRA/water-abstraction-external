/**
 * Routes for the /users/reset-password endpoints
 *
 * @module UserResetPasswordRoutes
 */

import {
  submitResetPassword,
  viewCheckEmail,
  viewResetPassword
} from '../../controllers/users/reset-password.controller.js'

export default [
  {
    method: 'GET',
    options: {
      auth: false,
      handler: viewResetPassword
    },
    path: '/users/reset-password'
  },
  {
    method: 'POST',
    options: {
      auth: false,
      handler: submitResetPassword
    },
    path: '/users/reset-password'
  },
  {
    method: 'GET',
    options: {
      auth: false,
      handler: viewCheckEmail
    },
    path: '/users/reset-password/check-email'
  }
]
