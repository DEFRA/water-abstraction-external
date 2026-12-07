/**
 * Routes for the /licences/add endpoints
 *
 * @module LicencesAddRoutes
 */

import {
  setup,
  submitCancel,
  submitCheck,
  submitFao,
  submitLicenceNumber,
  viewCancel,
  viewCheck,
  viewFao,
  viewLetterSent,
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
  },
  {
    handler: viewCheck,
    method: 'GET',
    path: '/licences/add/{sessionId}/check'
  },
  {
    handler: submitCheck,
    method: 'POST',
    path: '/licences/add/{sessionId}/check'
  },
  {
    handler: viewCancel,
    method: 'GET',
    path: '/licences/add/{sessionId}/cancel'
  },
  {
    handler: submitCancel,
    method: 'POST',
    path: '/licences/add/{sessionId}/cancel'
  },
  {
    handler: viewLetterSent,
    method: 'GET',
    path: '/licences/add/letter-sent/{notificationId}'
  }
]
