/**
 * Routes for the /users/reset-password endpoints
 *
 * @module UserResetPasswordRoutes
 */

import {
  setupChangePassword,
  submitChangePassword,
  submitEmail,
  viewChangePassword,
  viewCheckEmail,
  viewEmail
} from '../../controllers/users/reset-password.controller.js'

export default [
  {
    method: 'GET',
    options: {
      auth: false,
      handler: viewEmail
    },
    path: '/users/reset-password/email'
  },
  {
    method: 'POST',
    options: {
      auth: false,
      handler: submitEmail
    },
    path: '/users/reset-password/email'
  },
  {
    method: 'GET',
    options: {
      auth: false,
      handler: viewCheckEmail
    },
    path: '/users/reset-password/check-email'
  },
  {
    method: 'GET',
    options: {
      auth: false,
      handler: setupChangePassword
    },
    path: '/users/reset-password/change-password/setup/{resetGuid}'
  },
  {
    method: 'GET',
    options: {
      auth: false,
      handler: viewChangePassword
    },
    path: '/users/reset-password/change-password/{resetGuid}'
  },
  {
    method: 'POST',
    options: {
      auth: false,
      handler: submitChangePassword
    },
    path: '/users/reset-password/change-password/{resetGuid}'
  }
]
