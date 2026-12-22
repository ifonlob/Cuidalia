import { describe, expect, it } from 'vitest'

import { rankEligibleCandidates } from '../src/services/compatibility.js'

const firstId = '000000000000000000000001'
const secondId = '000000000000000000000002'
const thirdId = '000000000000000000000003'

function candidate(id = firstId, preferences = { matched: 1, total: 2 }, continuity = true) {
  return { id, preferences, continuity }
}

describe('rankEligibleCandidates', () => {
  it('orders two eligible candidates by the sum of their explained points', () => {
    const result = rankEligibleCandidates([
      candidate(secondId, { matched: 2, total: 2 }, false),
      candidate(),
    ])

    expect(result).toEqual([
      {
        id: firstId,
        score: 75,
        factors: [
          {
            key: 'preferences',
            weight: 50,
            status: 'known',
            value: 0.5,
            points: 25,
            explanation: 'Coincide con 1 de 2 preferencias registradas.',
          },
          {
            key: 'continuity',
            weight: 50,
            status: 'known',
            value: 1,
            points: 50,
            explanation: 'Ha atendido anteriormente a esta persona.',
          },
        ],
      },
      {
        id: secondId,
        score: 50,
        factors: [
          {
            key: 'preferences',
            weight: 50,
            status: 'known',
            value: 1,
            points: 50,
            explanation: 'Coincide con 2 de 2 preferencias registradas.',
          },
          {
            key: 'continuity',
            weight: 50,
            status: 'known',
            value: 0,
            points: 0,
            explanation: 'El historial comprobado no contiene atenciones anteriores a esta persona.',
          },
        ],
      },
    ])
  })

  it('returns scores of 100 and 0 for fully known extremes', () => {
    const result = rankEligibleCandidates([
      candidate(firstId, { matched: 0, total: 2 }, false),
      candidate(secondId, { matched: 2, total: 2 }, true),
    ])

    expect(result.map(({ id, score }) => ({ id, score }))).toEqual([
      { id: secondId, score: 100 },
      { id: firstId, score: 0 },
    ])
  })

  it('breaks ties on the published score by ID regardless of input order', () => {
    const first = candidate(firstId, { matched: 1, total: 3 }, false)
    const second = candidate(secondId, { matched: 3334, total: 10000 }, false)
    const third = candidate(thirdId, { matched: 1, total: 3 }, false)

    for (const list of [[third, second, first], [second, first, third], [first, third, second]]) {
      expect(rankEligibleCandidates(list).map(({ id, score }) => ({ id, score }))).toEqual([
        { id: firstId, score: 16.67 },
        { id: secondId, score: 16.67 },
        { id: thirdId, score: 16.67 },
      ])
    }
  })

  it('rounds half a hundredth up and shows the rounded contribution in the score', () => {
    const [result] = rankEligibleCandidates([
      candidate(firstId, { matched: 107, total: 2000 }, true),
    ])

    expect(result.factors[0].points).toBe(2.68)
    expect(result.score).toBe(52.68)
  })

  it('distinguishes missing continuity from known zero and keeps both candidates', () => {
    const result = rankEligibleCandidates([
      candidate(firstId, { matched: 2, total: 2 }, null),
      candidate(secondId, { matched: 0, total: 2 }, false),
    ])

    expect(result.map(({ id, score }) => ({ id, score }))).toEqual([
      { id: secondId, score: 0 },
      { id: firstId, score: null },
    ])
    expect(result[0].factors[1]).toMatchObject({ status: 'known', value: 0, points: 0 })
    expect(result[1].factors[0]).toMatchObject({ status: 'known', weight: 50, points: 50 })
    expect(result[1].factors[1]).toEqual({
      key: 'continuity',
      weight: 50,
      status: 'missing',
      value: null,
      points: null,
      explanation: 'No hay información suficiente sobre atenciones anteriores.',
    })
  })

  it('shows missing preferences and orders incomplete profiles by ID', () => {
    const result = rankEligibleCandidates([
      candidate(thirdId, null, null),
      candidate(secondId, null, true),
      candidate(firstId, { matched: 1, total: 2 }, null),
    ])

    expect(result.map(({ id, score }) => ({ id, score }))).toEqual([
      { id: firstId, score: null },
      { id: secondId, score: null },
      { id: thirdId, score: null },
    ])
    expect(result[1].factors[0]).toEqual({
      key: 'preferences',
      weight: 50,
      status: 'missing',
      value: null,
      points: null,
      explanation: 'No hay información suficiente para comparar preferencias.',
    })
    expect(result[1].factors[1].points).toBe(50)
    expect(result[2].factors.map(({ points }) => points)).toEqual([null, null])
  })

  it('returns an empty result for an empty list', () => {
    expect(rankEligibleCandidates([])).toEqual([])
  })

  it.each([
    ['a non-list', null],
    ['a sparse list', Array(1)],
    ['an invalid identifier', [candidate('not-an-id')]],
    ['a noncanonical identifier', [candidate('ABCDEF000000000000000001')]],
    ['missing evidence fields', [{ id: firstId }]],
    ['a caller-supplied eligibility flag', [{ ...candidate(), eligible: false }]],
    ['a duplicate identifier', [candidate(), candidate()]],
    ['a zero denominator', [candidate(firstId, { matched: 0, total: 0 })]],
    ['more matches than preferences', [candidate(firstId, { matched: 3, total: 2 })]],
    ['a negative count', [candidate(firstId, { matched: -1, total: 2 })]],
    ['a fractional count', [candidate(firstId, { matched: 0.5, total: 2 })]],
    ['a nonfinite count', [candidate(firstId, { matched: 1, total: Infinity })]],
    ['an unsafe integer', [candidate(firstId, { matched: 1, total: 2 ** 53 })]],
    ['string continuity', [candidate(firstId, null, 'false')]],
  ])('rejects %s', (_description, input) => {
    expect(() => rankEligibleCandidates(input)).toThrow(TypeError)
  })

  it('does not mutate the input or reuse mutable results between calls', () => {
    const preferences = Object.freeze({ matched: 2, total: 2 })
    const first = Object.freeze(candidate(firstId))
    const second = Object.freeze(candidate(secondId, preferences, true))
    const input = Object.freeze([first, second])

    const firstResult = rankEligibleCandidates(input)
    firstResult[0].factors[0].points = 0

    expect(input).toEqual([candidate(firstId), candidate(secondId, { matched: 2, total: 2 }, true)])
    expect(rankEligibleCandidates(input)[0]).toMatchObject({
      id: secondId,
      score: 100,
      factors: [{ points: 50 }, { points: 50 }],
    })
  })

  it('matches an integer reference across 1890 matrices and reversed input', () => {
    for (let total = 1; total <= 60; total += 1) {
      for (let matched = 0; matched <= total; matched += 1) {
        const preferences = { matched, total }
        const input = [
          candidate(firstId, preferences, false),
          candidate(secondId, preferences, true),
          candidate(thirdId, preferences, null),
        ]
        const scaled = matched * 5000
        let cents = Math.floor(scaled / total)
        if ((scaled % total) * 2 >= total) cents += 1

        const result = rankEligibleCandidates(input)
        expect(result).toEqual(rankEligibleCandidates([...input].reverse()))
        expect(result.map(({ id, score }) => [id, score])).toEqual([
          [secondId, (5000 + cents) / 100],
          [firstId, cents / 100],
          [thirdId, null],
        ])
      }
    }
  })

  it('computes the maximum score with maximum safe integer counts', () => {
    const total = Number.MAX_SAFE_INTEGER
    const [result] = rankEligibleCandidates([candidate(firstId, { matched: total, total }, true)])

    expect(result).toMatchObject({ score: 100, factors: [{ points: 50 }, { points: 50 }] })
  })

  it('rejects a canonical ID followed by a newline', () => {
    expect(() => rankEligibleCandidates([candidate(`${firstId}\n`)])).toThrow(TypeError)
  })
})
