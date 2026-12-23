/**
 * Our router plugin which pulls in the various routes we have defined ready to be registered with the Hapi server
 * @module RouterPlugin
 */

import AirbrakeConfig from 'water-abstraction-engine/config/airbrake.config.js'
import FilterRoutesService from 'water-abstraction-engine/services/plugins/filter-routes.service.js'

import HealthRoutes from '../routes/health.routes.js'
import LicenceRoutes from '../routes/licences.routes.js'
import LicencesAddRoutes from '../routes/licences/add.routes.js'
import LicencesRegisterRoutes from '../routes/licences/register.routes.js'
import UserChangeEmailRoutes from '../routes/users/change-email.routes.js'
import UserChangePasswordRoutes from '../routes/users/change-password.routes.js'
import UserCurrentPasswordRoutes from '../routes/users/current-password.routes.js'
import UserRegisterRoutes from '../routes/users/register.routes.js'
import UserResetPasswordRoutes from '../routes/users/reset-password.routes.js'

const routes = [
  ...HealthRoutes,
  ...LicenceRoutes,
  ...LicencesAddRoutes,
  ...LicencesRegisterRoutes,
  ...UserChangeEmailRoutes,
  ...UserChangePasswordRoutes,
  ...UserCurrentPasswordRoutes,
  ...UserRegisterRoutes,
  ...UserResetPasswordRoutes
]

export default {
  name: 'router-external',
  register: (server, _options) => {
    // Filter our any routes which should not be registered. Typically, these will be unfinished endpoints we filter
    // out when running in production
    const filteredRoutes = FilterRoutesService(routes, AirbrakeConfig.environment)

    server.route(filteredRoutes)
  }
}
