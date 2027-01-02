/**
 * Determines the licence holder (company ID and name) for the first licence linked to a user verification
 * @module FetchPrimaryLicenceHolderDal
 */

import { db } from 'water-abstraction-engine/db/db.js'

/**
 * Determines the licence holder (company ID and name) for the first licence linked to a user verification
 *
 * When a user registers their first licence, the service needs to create a company 'LicenceEntity' with the name of the
 * licence's licence holder.
 *
 * In order to create that record we have to work backward from the user verification record. This will be linked to
 * a `UserVerificationDocument`, which is linked to a `LicenceDocumentHeader`, which in turn is linked to a `Licence`.
 *
 * Once we have the licence, we have to work out the 'current' licence version in order to determine the associated
 * company (licence holder).
 *
 * > This was not our design! We're forced to work with the legacy design until the whole service is migrated!
 *
 * @param {string} userVerificationId - The ID of the user verification to fetch the primary licence holder for
 *
 * @returns {Promise<object>} The company ID and name of the primary licence holder
 */
export default async function fetchPrimaryLicenceHolderDal(userVerificationId) {
  const params = [userVerificationId]

  const query = `
WITH
-- The legacy service allows multiple licences to be linked to a single user verification, though only the first is used
-- to determine the primary licence holder, and therefore the primary company entity. In our migrated version only one
-- licence at a time can be registered. But we add an ORDER BY and a LIMIT to our query to ensure a repeatable result.
first_verified_licence AS (
  SELECT
    l.id AS licence_id,
    l.licence_ref
  FROM
    public.user_verification_documents uvd
  INNER JOIN
    public.licence_document_headers ldh
    ON ldh.id = uvd.licence_document_header_id
  INNER JOIN
    public.licences l
    ON l.licence_ref = ldh.licence_ref
  WHERE
    uvd.user_verification_id = ?
  ORDER BY
    uvd.licence_document_header_id ASC
  LIMIT 1
),
latest_licence_version AS (
  SELECT DISTINCT ON (lv.licence_id)
    lv.id AS licence_version_id,
    lv.company_id
  FROM
    public.licence_versions lv
  INNER JOIN
    first_verified_licence fvl
    ON fvl.licence_id = lv.licence_id
  WHERE
    lv.start_date <= CURRENT_DATE
  ORDER BY
    lv.licence_id ASC,
    lv."issue" DESC,
    lv."increment" DESC
),
licence_holder AS (
  SELECT
    c.id AS company_id,
    c."name"
  FROM
    public.companies c
  INNER JOIN
    latest_licence_version llv
    ON llv.company_id = c.id
)
SELECT
  lh.company_id AS "companyId",
  lh."name"
FROM
  licence_holder lh;
  `

  const results = await db.raw(query, params)

  return {
    companyId: results.rows[0].companyId,
    name: results.rows[0].name
  }
}
