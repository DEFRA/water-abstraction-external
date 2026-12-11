/**
 * Config values used to enable feature flags
 * @module FeatureFlagsConfig
 */

// We import dotenv directly in each config file to support unit tests that depend on this subset of config.
// Importing dotenv in multiple places has no effect on the app when running for real.
import dotenv from 'water-abstraction-engine/wrappers/dotenv.wrapper.js'

dotenv.config()

export default {}
