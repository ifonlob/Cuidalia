import { timingSafeEqual } from 'node:crypto'

import User from '../models/User.js'
import { hashPassword } from '../utils/password.js'
import {
  generateInvitationToken,
  hashInvitationToken,
  isInvitationTokenFormat,
} from '../utils/invitationToken.js'

const INVITATION_TTL_MS = 24 * 60 * 60 * 1000

function invitationError(code, message) {
  const error = new Error(message)
  error.code = code
  return error
}

function isPending(user) {
  return user?.activation?.state === 'pending' && !user.passwordHash
}

/**
 * Emite (o reemite) la invitación de una cuenta pendiente de `companyId`.
 * Solo se persiste la huella SHA-256 del token; reemitir sustituye la
 * huella anterior, que deja de ser válida. Devuelve el token una sola vez
 * para que la capa HTTP construya la URL de activación y la entregue por
 * el canal privado acordado.
 */
export async function issueInvitation({ companyId, userId, now = new Date() }) {
  const user = await User.findById(userId)
    .select('_id companyId isActive activation.state +passwordHash')
    .lean()

  if (!user || !user.companyId.equals(companyId)) {
    throw invitationError('REFERENCE_NOT_FOUND', 'El trabajador no existe en esta empresa.')
  }
  if (!isPending(user)) {
    throw invitationError(
      'INVALID_INVITATION_STATE',
      'Solo una cuenta pendiente puede recibir una invitación.',
    )
  }

  const token = generateInvitationToken()
  const expiresAt = new Date(now.getTime() + INVITATION_TTL_MS)

  const result = await User.updateOne(
    {
      _id: user._id,
      companyId,
      isActive: false,
      'activation.state': 'pending',
      passwordHash: { $exists: false },
    },
    {
      $set: {
        'activation.tokenHash': hashInvitationToken(token),
        'activation.expiresAt': expiresAt,
      },
    },
  )

  if (result.matchedCount !== 1) {
    throw invitationError(
      'INVALID_INVITATION_STATE',
      'Solo una cuenta pendiente puede recibir una invitación.',
    )
  }

  return { userId: user._id, token, expiresAt }
}

const MIN_PASSWORD_CHARACTERS = 15
const MAX_PASSWORD_BYTES = 72

function hashesEqual(a, b) {
  const left = Buffer.from(a ?? '', 'utf8')
  const right = Buffer.from(b ?? '', 'utf8')
  return left.length === right.length && timingSafeEqual(left, right)
}

function invalidInvitation(targetExists) {
  const error = invitationError('INVITATION_INVALID', 'El enlace de activación no es válido.')
  error.activationTargetExists = targetExists
  return error
}

/**
 * Consume una invitación y activa la cuenta en una única escritura
 * condicional: solo prospera si en el momento de escribir la huella sigue
 * vigente y la cuenta continúa pendiente y sin contraseña. La caducidad se
 * reevalúa con el reloj de MongoDB (`$$NOW`) en esa misma escritura, así
 * que un enlace que vence mientras se calcula el hash también se rechaza.
 * Dos activaciones simultáneas con el mismo token no pueden prosperar
 * ambas. Cualquier rechazo lleva el mismo código `INVITATION_INVALID`.
 */
export async function activateInvitation(
  { userId, token, password, now = new Date() },
  { hashPasswordFn = hashPassword } = {},
) {
  const user = await User.findById(userId)
    .select('_id isActive activation.state activation.expiresAt +activation.tokenHash +passwordHash')
    .lean()

  const targetExists = isPending(user)
  if (!targetExists || !isInvitationTokenFormat(token) || !user.activation.tokenHash) {
    throw invalidInvitation(targetExists)
  }

  if (
    typeof password !== 'string' ||
    [...password].length < MIN_PASSWORD_CHARACTERS ||
    Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES
  ) {
    const error = invitationError(
      'INVALID_PASSWORD_POLICY',
      'La contraseña debe tener al menos 15 caracteres y un máximo de 72 bytes.',
    )
    throw error
  }

  const presentedHash = hashInvitationToken(token)
  if (
    !hashesEqual(presentedHash, user.activation.tokenHash) ||
    !(user.activation.expiresAt instanceof Date) ||
    user.activation.expiresAt.getTime() <= now.getTime()
  ) {
    throw invalidInvitation(targetExists)
  }

  const passwordHash = await hashPasswordFn(password)

  const result = await User.updateOne(
    {
      _id: user._id,
      isActive: false,
      'activation.state': 'pending',
      'activation.tokenHash': presentedHash,
      passwordHash: { $exists: false },
      $expr: { $gt: ['$activation.expiresAt', '$$NOW'] },
    },
    {
      $set: { passwordHash, isActive: true },
      $unset: { activation: '' },
    },
  )

  if (result.matchedCount !== 1) {
    throw invalidInvitation(targetExists)
  }

  return { userId: user._id }
}
