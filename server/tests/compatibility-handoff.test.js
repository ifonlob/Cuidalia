import { describe, expect, it, vi } from 'vitest'

import { rankEligibleCandidates } from '../src/services/compatibility.js'

const companyA = 'company-a'
const companyB = 'company-b'
const visitA = 'visit-a'
const visitB = 'visit-b'
const emptyVisit = 'empty-visit-a'
const eligibleA = '000000000000000000000001'
const occupied = '000000000000000000000002'
const onLeave = '000000000000000000000003'
const partialAvailability = '000000000000000000000004'
const eligibleB = '000000000000000000000005'
const missingRequirement = '000000000000000000000006'
const inactive = '000000000000000000000007'

function createHandoffFixture() {
  // Precomputed outputs of the #238 double. No eligibility rules are implemented here.
  const eligibleByScope = new Map([
    [`${companyA}:${visitA}`, [eligibleA]],
    [`${companyA}:${emptyVisit}`, []],
    [`${companyB}:${visitB}`, [eligibleB]],
  ])
  const strongEvidence = { preferences: { matched: 2, total: 2 }, continuity: true }
  const evidenceById = new Map([
    [eligibleA, { preferences: { matched: 1, total: 2 }, continuity: false }],
    [occupied, strongEvidence],
    [onLeave, strongEvidence],
    [partialAvailability, strongEvidence],
    [eligibleB, strongEvidence],
    [missingRequirement, strongEvidence],
    [inactive, strongEvidence],
  ])

  return {
    listEligibleIds: vi.fn(({ companyId, visitId }) =>
      eligibleByScope.get(`${companyId}:${visitId}`) ?? null),
    readEvidence: vi.fn((_scope, id) => evidenceById.get(id)),
    evidenceById,
  }
}

function rankFromEligibilityFixture(scope, { listEligibleIds, readEvidence }) {
  const eligibleIds = listEligibleIds(scope)
  if (eligibleIds === null) return null

  return rankEligibleCandidates(eligibleIds.map((id) => {
    const { preferences, continuity } = readEvidence(scope, id)
    return { id, preferences, continuity }
  }))
}

describe('compatibility handoff with the #238 double', () => {
  it('only reads evidence for the C1 eligible candidate even if all excluded candidates could score 100', () => {
    const sources = createHandoffFixture()
    const scope = { companyId: companyA, visitId: visitA }

    // Counterfactual calculation only: none of these IDs may reach the handoff below.
    const excluded = [occupied, onLeave, partialAvailability, eligibleB, missingRequirement, inactive]
    const counterfactual = rankEligibleCandidates(
      excluded.map((id) => ({ id, ...sources.evidenceById.get(id) })),
    )
    expect(counterfactual.map(({ score }) => score)).toEqual([100, 100, 100, 100, 100, 100])

    expect(rankFromEligibilityFixture(scope, sources)).toMatchObject([
      { id: eligibleA, score: 25, factors: [{ points: 25 }, { points: 0 }] },
    ])
    expect(sources.readEvidence.mock.calls).toEqual([[scope, eligibleA]])
  })

  it('returns only each company’s eligible candidate even if the evidence source contains both', () => {
    const sources = createHandoffFixture()
    const scopeA = { companyId: companyA, visitId: visitA }
    const scopeB = { companyId: companyB, visitId: visitB }

    expect(rankFromEligibilityFixture(scopeA, sources)).toMatchObject([{ id: eligibleA, score: 25 }])
    expect(rankFromEligibilityFixture(scopeB, sources)).toMatchObject([{ id: eligibleB, score: 100 }])
    expect(sources.readEvidence.mock.calls).toEqual([[scopeA, eligibleA], [scopeB, eligibleB]])
  })

  it('does not read evidence for a foreign or unknown visit', () => {
    const sources = createHandoffFixture()

    expect(rankFromEligibilityFixture({ companyId: companyA, visitId: visitB }, sources)).toBeNull()
    expect(rankFromEligibilityFixture({ companyId: companyA, visitId: 'unknown' }, sources)).toBeNull()
    expect(sources.readEvidence).not.toHaveBeenCalled()
  })

  it('keeps an authorized empty list distinct from a denied visit', () => {
    const sources = createHandoffFixture()

    expect(rankFromEligibilityFixture({ companyId: companyA, visitId: emptyVisit }, sources))
      .toEqual([])
    expect(sources.readEvidence).not.toHaveBeenCalled()
  })
})
