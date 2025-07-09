import { Schema, models, model } from "mongoose"

const employeePhotoSchema = new Schema(
  {
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
)

const EmployeePhoto = models.EmployeePhoto || model("EmployeePhoto", employeePhotoSchema)
export default EmployeePhoto