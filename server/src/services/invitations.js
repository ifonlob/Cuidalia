import User from '../models/User.js'
import { generateInvitationToken, hashInvitationToken } from '../utils/invitationToken.js'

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
