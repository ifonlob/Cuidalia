import { describe, expect, it } from 'vitest'

import {
  FAMILY_REQUEST_INITIAL_STATUS,
  getFamilyRequestAccessError,
  getFamilyRequestUpdateError,
} from '../src/services/familyRequestRules.js'

const author = { id: 'family-a1', role: 'familiar', companyId: 'company-a' }
const sameHousehold = { ...author, id: 'family-a1-other' }
const otherHousehold = { ...author, id: 'family-a2' }
const otherCompany = { ...author, id: 'family-b1', companyId: 'company-b' }
const coordinator = { id: 'coordinator-a', role: 'coordinador', companyId: 'company-a' }
const foreignCoordinator = { ...coordinator, id: 'coordinator-b', companyId: 'company-b' }
const caregiver = { id: 'caregiver-a', role: 'cuidador', companyId: 'company-a' }

const storedRequest = Object.freeze({
  id: 'request-a1',
  authorId: author.id,
  householdId: 'household-a1',
  companyId: author.companyId,
  status: 'open',
  version: 3,
})

describe('reglas de acceso de solicitudes familiares con F1', () => {
  it.each([
    ['autor con vínculo vigente', author, storedRequest, true, null],
    ['autor revocado con la misma sesión', author, storedRequest, false, 404],
    ['otro familiar del mismo hogar', sameHousehold, storedRequest, true, 404],
    ['familiar de otro hogar', otherHousehold, storedRequest, false, 404],
    ['familiar de otra empresa', otherCompany, storedRequest, false, 404],
    ['coordinación propia con autor revocado', coordinator, storedRequest, false, null],
    ['coordinación ajena', foreignCoordinator, storedRequest, false, 404],
    ['cuidador no autorizado', caregiver, storedRequest, false, 403],
    ['recurso inexistente con rol permitido', author, null, false, 404],
    ['rol prohibido antes de comprobar si existe', caregiver, null, false, 403],
    ['sesión inválida antes de resolver el recurso', null, null, false, 401],
  ])('detalle: %s', (_case, actor, resource, hasActiveLink, expected) => {
    expect(getFamilyRequestAccessError({ actor, resource, hasActiveLink, operation: 'read' }))
      .toBe(expected)
  })

  it('solo deja en el listado del autor las solicitudes propias con vínculo vigente en su empresa', () => {
    const candidates = [
      { resource: storedRequest, hasActiveLink: true },
      { resource: { ...storedRequest, id: 'request-old', householdId: 'household-a2' }, hasActiveLink: false },
      { resource: { ...storedRequest, id: 'request-other-author', authorId: sameHousehold.id }, hasActiveLink: true },
      { resource: { ...storedRequest, id: 'request-b1', companyId: otherCompany.companyId }, hasActiveLink: true },
    ]

    const visible = candidates.filter((candidate) =>
      getFamilyRequestAccessError({ actor: author, operation: 'read', ...candidate }) === null,
    )

    expect(visible.map(({ resource }) => resource.id)).toEqual(['request-a1'])
  })

  it.each([
    ['familiar con vínculo vigente', author, true, null],
    ['familiar con vínculo revocado', author, false, 404],
    ['familiar ajeno aunque se indique vínculo', otherCompany, true, 404],
    ['coordinación sin permiso de creación familiar', coordinator, true, 403],
  ])('creación: %s', (_case, actor, hasActiveLink, expected) => {
    const resource = { id: 'household-a1', companyId: 'company-a' }

    expect(getFamilyRequestAccessError({ actor, resource, hasActiveLink, operation: 'create' }))
      .toBe(expected)
  })

  it('inicia la solicitud en abierta', () => {
    expect(FAMILY_REQUEST_INITIAL_STATUS).toBe('open')
  })
})

describe('reglas de actualización de solicitudes familiares', () => {
  it.each([
    ['open', 'in_review', null],
    ['open', 'resolved', null],
    ['in_review', 'resolved', null],
    ['open', 'open', 409],
    ['in_review', 'in_review', 409],
    ['in_review', 'open', 409],
    ['resolved', 'in_review', 409],
    ['resolved', 'open', 409],
    ['resolved', 'resolved', 409],
    ['unknown', 'resolved', 409],
    ['open', 'unknown', 409],
  ])('transición de %s a %s: %s', (status, nextStatus, expected) => {
    const resource = Object.freeze({ ...storedRequest, status })
    const change = Object.freeze({ status: nextStatus, expectedVersion: 3 })

    expect(getFamilyRequestUpdateError({ actor: coordinator, resource, change })).toBe(expected)
    expect(resource).toEqual({ ...storedRequest, status })
    expect(change).toEqual({ status: nextStatus, expectedVersion: 3 })
  })

  it.each([
    ['sesión inválida', null, storedRequest, 401],
    ['autor sin permiso de responder', author, storedRequest, 403],
    ['cuidador', caregiver, storedRequest, 403],
    ['coordinación ajena', foreignCoordinator, storedRequest, 404],
    ['recurso inexistente', coordinator, null, 404],
    ['coordinación propia', coordinator, storedRequest, 409],
  ])('versión obsoleta: %s', (_case, actor, resource, expected) => {
    const change = { status: 'resolved', expectedVersion: 2, response: 'Horario revisado.' }

    expect(getFamilyRequestUpdateError({ actor, resource, change })).toBe(expected)
  })

  it('rechaza la versión anterior después de observar la actualización ganadora', () => {
    const change = { status: 'resolved', expectedVersion: 3, response: 'Horario revisado.' }
    const newerResource = { ...storedRequest, status: 'in_review', version: 4 }

    expect(getFamilyRequestUpdateError({ actor: coordinator, resource: storedRequest, change })).toBeNull()
    expect(getFamilyRequestUpdateError({ actor: coordinator, resource: newerResource, change })).toBe(409)
  })
})
