import mongoose from 'mongoose'

const { Schema } = mongoose

// Cuenta pendiente de activación (S4-13): sin contraseña hasta que una
// invitación vigente se consume. `state` distingue la pendiente de la
// desactivada (que conserva su hash). La huella nunca sale en consultas
// ordinarias.
const activationSchema = new Schema(
  {
    state: { type: String, required: true, enum: ['pending'] },
    tokenHash: { type: String, select: false },
    expiresAt: { type: Date },
  },
  { _id: false },
)

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    passwordHash: {
      type: String,
      select: false,
      required: function () {
        return !this.activation
      },
    },
    role: { type: String, required: true, enum: ['coordinador', 'cuidador'] },
    companyId: { type: Schema.Types.ObjectId, required: true },
    isActive: { type: Boolean, required: true, default: true },
    activation: { type: activationSchema, required: false },
  },
  { timestamps: true },
)

userSchema.index({ email: 1 }, { unique: true })

const User = mongoose.models.User ?? mongoose.model('User', userSchema)

export default User
