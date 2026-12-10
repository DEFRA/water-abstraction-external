/**
 * Routes for the /licences/register endpoints
 *
 * @module LicencesRegisterRoutes
 */

import { submitSecurityCode, viewSecurityCode } from '../../controllers/licences/register.controller.js'

export default [
  {
    handler: viewSecurityCode,
    method: 'GET',
    path: '/licences/register/security-code'
  },
  {
    handler: submitSecurityCode,
    method: 'POST',
    path: '/licences/register/security-code'
  }
]
