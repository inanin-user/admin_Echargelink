import Employee from "@/models/employee";
import { connectMongoDB } from "../../../../../lib/mongodb";
import AnnualLeaveRecord from "@/models/annualLeaveRecord";

export const GET = async (request, { params }) => {
  const { id } = params;
  try {
    await connectMongoDB();

    const employee = await Employee.findById(id);
    return new Response(JSON.stringify(employee), { status: 200 });
  } catch (error) {
    return new Response("Failed to fetch employee", { status: 500 });
  }
};

export const PATCH = async (request, { params }) => {
  try {
    const employeeData = await request.json();
    await connectMongoDB();

    const existingEmployee = await Employee.findById(params.id);
    if (!existingEmployee) {
      return new Response("Employee not found", { status: 404 });
    }

    // Update only the fields that are present in employeeData
    Object.keys(employeeData).forEach((key) => {
      if (employeeData[key] !== undefined) {
        existingEmployee[key] = employeeData[key];
      }
    });

    await existingEmployee.save();

    const findExisitingAnnualRecord = await AnnualLeaveRecord.find({
      employeeId: params.id,
      year: new Date().getFullYear(),
    });

    if (
      employeeData.staffType === "Full time" &&
      findExisitingAnnualRecord.length === 0
    ) {
      const currentYear = new Date().getFullYear();
      const newRecord = {
        employeeId: params.id,
        year: currentYear,
        totalLeave: employeeData.annualLeave,
        leaveUsed: 0,
        leaveBalance: employeeData.annualLeave,
      };
      await AnnualLeaveRecord.create(newRecord);
    }

    return new Response("Successfully updated the employee", { status: 200 });
  } catch (error) {
    console.error("Error updating employee:", error);
    return new Response(`Error updating employee: ${error.message}`, {
      status: 500,
    });
  }
};

export const DELETE = async (request, { params }) => {
  try {
    await connectMongoDB();

    // Find the prompt by ID and remove it
    await Employee.findByIdAndDelete(params.id);

    return new Response("Employee deleted successfully", { status: 200 });
  } catch (error) {
    return new Response("Error deleting employee", { status: 500 });
  }
};
