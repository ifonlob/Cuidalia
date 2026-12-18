import mongoose from 'mongoose'

const { Schema } = mongoose

// Baja de un cuidador como intervalo semiabierto [startAt, endAt) en UTC.
// No guarda diagnósticos ni información clínica: solo el periodo operativo.
const caregiverAbsenceSchema = new Schema(
  {
    companyId: { type: Schema.Types.ObjectId, required: true },
    caregiverId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    recordedById: {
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
  },
  { timestamps: true },
)

// Consulta prevista (S4-02): bajas de un cuidador en una empresa desde un
// instante. No único: dos bajas pueden solaparse para el mismo cuidador.
caregiverAbsenceSchema.index({ companyId: 1, caregiverId: 1, startAt: 1 })

const CaregiverAbsence =
  mongoose.models.CaregiverAbsence ??
  mongoose.model('CaregiverAbsence', caregiverAbsenceSchema)

export default CaregiverAbsence
