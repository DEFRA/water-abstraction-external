/**
 * Routes for the /licences/add endpoints
 *
 * @module LicencesAddRoutes
 */

import { setup, submitLicenceNumber, viewLicenceNumber } from '../../controllers/licences/add.controller.js'

export default [
  {
    handler: setup,
    method: 'GET',
    path: '/licences/add/setup'
  },
  {
    handler: viewLicenceNumber,
    method: 'GET',
    path: '/licences/add/{sessionId}/licence-number'
  },
  {
    handler: submitLicenceNumber,
    method: 'POST',
    path: '/licences/add/{sessionId}/licence-number'
  }
]
