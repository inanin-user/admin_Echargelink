import { Schema, models, model } from "mongoose"

const attachmentSchema = new Schema(
  {
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    fileName: {
      type: String,
      required: true
    }
  },
  { timestamps: true, 
    collection: 'hr-attachments'
   }
)

const Attachment = models.Attachment || model("Attachment", attachmentSchema)
export default Attachment