import mongoose from 'mongoose'

const { Schema } = mongoose

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, required: true, enum: ['coordinador', 'cuidador'] },
    companyId: { type: Schema.Types.ObjectId, required: true },
    isActive: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
)

userSchema.index({ email: 1 }, { unique: true })

const User = mongoose.models.User ?? mongoose.model('User', userSchema)

export default User
