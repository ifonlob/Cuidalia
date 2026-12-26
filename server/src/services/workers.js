import { Types } from 'mongoose'

import User from '../models/User.js'
import { createPendingUser } from './users.js'

// Directorio de trabajadores (#222, contrato provisional DG-03 aprobado
// individualmente por la responsable: sin ratificación colectiva todavía).
// La proyección de servicio incluye en secreto passwordHash y la huella
// de invitación solo para derivar el estado; el DTO nunca los expone.

const WORKER_PROJECTION = '_id name email role companyId isActive +passwordHash +activation.tokenHash activation.state activation.expiresAt'

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function toWorkerDto(user, now = new Date()) {
  const hasPassword = Boolean(user.passwordHash)
  const activation = user.activation ?? null
  const invitationExpiresAt = activation?.expiresAt ?? null
  const invitationStatus = !activation?.tokenHash
    ? 'none'
    : invitationExpiresAt && invitationExpiresAt.getTime() <= now.getTime()
      ? 'expired'
      : 'pending'

  const accountState = user.isActive
    ? 'active'
    : hasPassword
      ? 'deactivated'
      : activation?.tokenHash
        ? 'invited'
        : 'pending'

  return {
    _id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    companyId: String(user.companyId),
    isActive: user.isActive,
    accountState,
    invitation: {
      status: invitationStatus,
      expiresAt: invitationExpiresAt ? invitationExpiresAt.toISOString() : null,
    },
    // Solo elegibilidad por estado de cuenta: nunca disponibilidad horaria.
    assignable: accountState === 'active',
  }
}

export async function listWorkers(companyId, { q, limit, offset, includeDeactivated }, now = new Date()) {
  const filter = { companyId, role: 'cuidador' }

  if (!includeDeactivated) {
    // Desactivada = inactiva con contraseña fijada; la pendiente sin
    // contraseña sigue visible para poder invitarla o reemitir el enlace.
    filter.$nor = [{ isActive: false, passwordHash: { $exists: true, $ne: null } }]
  }

  if (q) {
    const pattern = new RegExp(escapeRegExp(q), 'i')
    filter.$and = [{ $or: [{ name: pattern }, { email: pattern }] }]
  }

  const total = await User.countDocuments(filter)
  const users = await User.find(filter)
    .select(WORKER_PROJECTION)
    .sort({ name: 1, _id: 1 })
    .skip(offset)
    .limit(limit)
    .lean()

  return { workers: users.map((user) => toWorkerDto(user, now)), total }
}

export async function createWorker({ companyId, name, email }) {
  try {
    const created = await createPendingUser({ name, email, role: 'cuidador', companyId })
    return toWorkerDto(created)
  } catch (error) {
    if (error?.code === 11000) {
      const duplicate = new Error('El correo electrónico ya está registrado.')
      duplicate.code = 'DUPLICATE_EMAIL'
      throw duplicate
    }
    throw error
  }
}

export async function updateWorkerName(companyId, workerId, name) {
  if (typeof workerId !== 'string' || !Types.ObjectId.isValid(workerId)) {
    return null
  }

  const existing = await User.findOne({ _id: workerId, companyId, role: 'cuidador' })
    .select('_id isActive +passwordHash')
    .lean()
  if (!existing) return null

  if (!existing.isActive && existing.passwordHash) {
    const conflict = new Error('Una cuenta desactivada es de solo lectura.')
    conflict.code = 'WORKER_DEACTIVATED'
    throw conflict
  }

  await User.updateOne(
    { _id: workerId, companyId, role: 'cuidador' },
    { $set: { name } },
  )

  return findWorkerByIdForCompany(companyId, workerId)
}

export async function findWorkerByIdForCompany(companyId, workerId, now = new Date()) {
  if (typeof workerId !== 'string' || !Types.ObjectId.isValid(workerId)) {
    return null
  }

  const user = await User.findOne({ _id: workerId, companyId, role: 'cuidador' })
    .select(WORKER_PROJECTION)
    .lean()

  return user ? toWorkerDto(user, now) : null
}
