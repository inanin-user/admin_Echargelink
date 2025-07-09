import { Schema, models, model } from "mongoose";

const employeeSalarySlipSchema = new Schema(
  {
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    payMethod: {
      type: String,
    },
    bankAcNumber: {
      type: String,
    },
    hourWorked: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true,
    },
    client: {
      type: String,
      required: true
    }
  },
  { timestamps: true, 
    collection: 'hr-salary-slip'
   }
);

const EmployeeSalarySlip = models.EmployeeSalarySlip || model("EmployeeSalarySlip", employeeSalarySlipSchema);
export default EmployeeSalarySlip;
