import mongoose from 'mongoose'

const { Schema } = mongoose

const authSessionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true },
    currentRefreshHash: { type: String, required: true },
    consumedRefreshHashes: { type: [String], default: [] },
    csrfToken: { type: String, required: true, select: false },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
    revocationReason: {
      type: String,
      enum: ['logout', 'refresh_reuse', 'rotation_limit', 'account_deactivated'],
      default: null,
    },
  },
  { timestamps: true },
)

authSessionSchema.index({ userId: 1 })
authSessionSchema.index({ currentRefreshHash: 1 }, { unique: true })
authSessionSchema.index({ consumedRefreshHashes: 1 })
authSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const AuthSession =
  mongoose.models.AuthSession ?? mongoose.model('AuthSession', authSessionSchema)

export default AuthSession
