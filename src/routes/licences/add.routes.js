/**
 * Routes for the /licences/add endpoints
 *
 * @module LicencesAddRoutes
 */

import {
  setup,
  submitFao,
  submitLicenceNumber,
  viewFao,
  viewLicenceNumber
} from '../../controllers/licences/add.controller.js'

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
  },
  {
    handler: viewFao,
    method: 'GET',
    path: '/licences/add/{sessionId}/fao'
  },
  {
    handler: submitFao,
    method: 'POST',
    path: '/licences/add/{sessionId}/fao'
  }
]
