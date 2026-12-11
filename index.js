/**
 * Entry point for the app, which starts the server
 *
 * @module Index
 */

import dotenv from 'water-abstraction-engine/wrappers/dotenv.wrapper.js'

dotenv.config()

import { start } from './src/server.js'

start()
