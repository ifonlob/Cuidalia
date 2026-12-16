import mongoose from 'mongoose'

const { Schema } = mongoose

const visitSchema = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, required: true },
    assistedPersonId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'AssistedPerson',
    },
    caregiverId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    startAt: { type: Date, required: true },
    endAt: {
      type: Date,
      required: true,
      validate: {
        validator: function (endAt) {
          return endAt > this.startAt
        },
        message: 'endAt debe ser posterior a startAt.',
      },
    },
    status: {
      type: String,
      required: true,
      enum: ['scheduled'],
      default: 'scheduled',
    },
  },
  { timestamps: true },
)

visitSchema.index({ companyId: 1, startAt: 1 })

const Visit = mongoose.models.Visit ?? mongoose.model('Visit', visitSchema)

export default Visit
