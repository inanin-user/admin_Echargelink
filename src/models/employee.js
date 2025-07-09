import mongoose, { Schema, models } from "mongoose";

const employeeSchema = new Schema(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
    salary: {
      type: Number,
    },
    allowance: {
      type: Number,
    },
    compensation: {
      type: Number,
    },
    annualLeave: {
      type: Number,
    },
    hourlyRate: {
      type: Number,
    },
    hoursWorked: {
      type: Number,
    },
    bonus: {
      type: Number,
    },
    duration: {
      type: Number,
    },
    staffType: {
      type: String,
      required: true,
    },
    employeeStatus: {
      type: String,
      required: true,
    },
    emergencyName: {
      type: String,
      required: true,
    },
    emergencyNumber: {
      type: String,
      required: true,
    },
    emergencyRelationship: {
      type: String,
      required: true,
    },
    emergencyName2: {
      type: String,
    },
    emergencyNumber2: {
      type: String,
    },
    emergencyRelationship2: {
      type: String,
    },
    mailingAddress: {
      type: String,
    },
    sickLeave: {
      type: Number,
      required: true,
    },
    hkid: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
    },
    client: {
      type: String,
      required: true,
    },
  },
  { timestamps: true, collection: "hr-employees" }
);

const Employee = models.Employee || mongoose.model("Employee", employeeSchema);
export default Employee;
