// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { generateUserId, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchUserAuthDetails from '../../../src/dal/users/fetch-user-auth-details.dal.js'

// Thing under test
import AuthService from '../../../src/services/plugins/auth.service.js'

describe('Plugins - Auth Service', () => {
  // water-abstraction-engine passes the request to the apps in case it is needed, but in external we don't
  const request = {}

  let session
  let user

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when the user is "valid" (they exist)', () => {
    beforeEach(() => {
      user = {
        id: generateUUID(),
        licenceEntity: {
          id: generateUUID(),
          licenceEntityRoles: []
        },
        licenceEntityId: generateUUID(),
        username: 'external@example.com'
      }
    })

    describe('but are not linked to any licences (have no roles)', () => {
      beforeEach(() => {
        session = { userId: generateUserId() }

        vi.spyOn(FetchUserAuthDetails, 'default').mockResolvedValue(user)
      })

      it('returns the user details with an empty scope and no permissions', async () => {
        const result = await AuthService(request, session)

        expect(result).toEqual({
          credentials: {
            permission: { manageAccess: false, manageReturns: false },
            scope: [],
            user
          },
          isValid: true
        })
      })
    })

    describe('and are linked to licences', () => {
      beforeEach(() => {
        session = {
          company: { id: generateUUID(), name: 'ACME Water Ltd' },
          userId: generateUserId()
        }
      })

      describe('as a "Basic access" user', () => {
        beforeEach(() => {
          user.licenceEntity.licenceEntityRoles.push({
            companyEntityId: session.company.id,
            id: generateUUID(),
            role: 'user'
          })

          vi.spyOn(FetchUserAuthDetails, 'default').mockResolvedValue(user)
        })

        it('returns the user details with the correct scope and permissions', async () => {
          const result = await AuthService(request, session)

          expect(result).toEqual({
            credentials: {
              permission: { manageAccess: false, manageReturns: false },
              scope: ['user'],
              user
            },
            isValid: true
          })
        })
      })

      describe('as a "Returns" user', () => {
        beforeEach(() => {
          user.licenceEntity.licenceEntityRoles.push({
            companyEntityId: session.company.id,
            id: generateUUID(),
            role: 'user_returns'
          })

          vi.spyOn(FetchUserAuthDetails, 'default').mockResolvedValue(user)
        })

        it('returns the user details with the correct scope and permissions', async () => {
          const result = await AuthService(request, session)

          expect(result).toEqual({
            credentials: {
              permission: { manageAccess: false, manageReturns: true },
              scope: ['user_returns'],
              user
            },
            isValid: true
          })
        })
      })

      describe('as a "Primary" user', () => {
        beforeEach(() => {
          // NOTE: When a user is a primary user, they typically also have a "user_returns" role, so we add both here to
          // test that the service correctly handles multiple roles.
          user.licenceEntity.licenceEntityRoles.push({
            companyEntityId: session.company.id,
            id: generateUUID(),
            role: 'user_returns'
          })

          user.licenceEntity.licenceEntityRoles.push({
            companyEntityId: session.company.id,
            id: generateUUID(),
            role: 'primary_user'
          })

          vi.spyOn(FetchUserAuthDetails, 'default').mockResolvedValue(user)
        })

        it('returns the user details with the correct scope and permissions', async () => {
          const result = await AuthService(request, session)

          expect(result).toEqual({
            credentials: {
              permission: { manageAccess: true, manageReturns: true },
              scope: ['user_returns', 'primary_user'],
              user
            },
            isValid: true
          })
        })
      })
    })
  })
})
