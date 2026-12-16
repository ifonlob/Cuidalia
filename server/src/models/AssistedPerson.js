import mongoose from 'mongoose'

const { Schema } = mongoose

const assistedPersonSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    companyId: { type: Schema.Types.ObjectId, required: true },
  },
  { timestamps: true },
)

const AssistedPerson =
  mongoose.models.AssistedPerson ?? mongoose.model('AssistedPerson', assistedPersonSchema)

export default AssistedPerson
