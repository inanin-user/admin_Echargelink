import { Schema, models, model } from "mongoose"

const annualLeaveRecordSchema = new Schema(
    {
      employeeId: {
        type: Schema.Types.ObjectId,
        ref: "Employee",
        required: true,
      },
      year: {
        type: Number,
        required: true,
      },
      totalLeave: {
        type: String,
        required: true,
      },
      leaveUsed: {
        type: Number,
        required: true,
      },
      leaveBalance: {
        type: String,
        required: true,
      },
    },
    { 
      collection: 'hr-annualleaverecords', // Specify your collection name
      timestamps: true 
    }
  );
  
  const AnnualLeaveRecord = models.AnnualLeaveRecord || model("AnnualLeaveRecord", annualLeaveRecordSchema);
  export default AnnualLeaveRecord;