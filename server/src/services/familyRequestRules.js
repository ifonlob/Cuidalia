export const FAMILY_REQUEST_INITIAL_STATUS = 'open'

const allowedTransitions = new Map([
  [FAMILY_REQUEST_INITIAL_STATUS, ['in_review', 'resolved']],
  ['in_review', ['resolved']],
])

export function getFamilyRequestAccessError({ actor, resource, operation, hasActiveLink }) {
  if (!actor?.id || !actor.companyId) {
    return 401
  }

  const isFamilyOperation = actor.role === 'familiar' && (operation === 'create' || operation === 'read')
  const isCoordinationOperation = actor.role === 'coordinador' && (operation === 'read' || operation === 'update')
  if (!isFamilyOperation && !isCoordinationOperation) {
    return 403
  }

  if (resource?.companyId !== actor.companyId) {
    return 404
  }

  if (isFamilyOperation && (hasActiveLink !== true || (operation === 'read' && resource.authorId !== actor.id))) {
    return 404
  }

  return null
}

export function getFamilyRequestUpdateError({ actor, resource, change }) {
  const accessError = getFamilyRequestAccessError({ actor, resource, operation: 'update' })
  if (accessError !== null) {
    return accessError
  }

  if (resource.version !== change.expectedVersion || !allowedTransitions.get(resource.status)?.includes(change.status)) {
    return 409
  }

  return null
}
