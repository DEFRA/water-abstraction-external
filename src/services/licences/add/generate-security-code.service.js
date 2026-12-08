/**
 * Generates the security code sent to the user in a letter when they add a licence to their account
 * @module GenerateSecurityCodeService
 */

import { randomInt } from 'node:crypto'

// The same characters the legacy CRM used. Characters that are easily confused, such as 0, O, 1, l and I, are left out
const SECURITY_CODE_CHARACTERS = '23456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ'
const SECURITY_CODE_LENGTH = 5

/**
 * Generates the security code sent to the user in a letter when they add a licence to their account
 *
 * The code matches the ones the legacy CRM generated: 5 characters picked at random from letters and numbers, leaving
 * out those that are easily confused when read from a letter. Unlike the legacy CRM we use `randomInt()` from
 * `node:crypto` rather than `Math.random()`, so the code cannot be predicted.
 *
 * @returns {string} The security code, for example `'aB3xK'`
 */
export default function generateSecurityCodeService() {
  return Array.from({ length: SECURITY_CODE_LENGTH }, () => {
    return SECURITY_CODE_CHARACTERS.charAt(randomInt(SECURITY_CODE_CHARACTERS.length))
  }).join('')
}
