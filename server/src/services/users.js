import User from '../models/User.js'
import { normalizeEmail } from '../utils/normalizeEmail.js'

const PUBLIC_PROJECTION = '_id name email role companyId isActive'

function toPublicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    companyId: user.companyId,
    isActive: user.isActive,
  }
}

export async function findUserForLogin(email) {
  const user = await User.findOne({ email: normalizeEmail(email) })
    .select('_id name email role companyId isActive +passwordHash')
    .lean()

  if (!user) return null

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    passwordHash: user.passwordHash,
    role: user.role,
    companyId: user.companyId,
    isActive: user.isActive,
  }
}

export async function findUserById(userId) {
  const user = await User.findById(userId).select(PUBLIC_PROJECTION).lean()

  return user ? toPublicUser(user) : null
}

// Identidad provisionada por el servidor sin contraseña (S4-13): pendiente
// de invitación, inaccesible para el login hasta activarla. El rol y la
// empresa los decide el alta, nunca el futuro titular.
export async function createPendingUser(data) {
  const user = await User.create({
    name: data.name,
    email: normalizeEmail(data.email),
    role: data.role,
    companyId: data.companyId,
    isActive: false,
    activation: { state: 'pending' },
  })

  return toPublicUser(user)
}

export async function createUser(data) {
  const user = await User.create({
    name: data.name,
    email: normalizeEmail(data.email),
    passwordHash: data.passwordHash,
    role: data.role,
    companyId: data.companyId,
    isActive: data.isActive ?? true,
  })

  return toPublicUser(user)
}
