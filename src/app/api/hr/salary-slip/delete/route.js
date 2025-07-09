import { connectMongoDB } from "../../../../../lib/mongodb";
import EmployeeSalarySlip from "../../../../../models/employeeSalarySlip";

export const DELETE = async (request) => {
  try {
    await connectMongoDB();
    const { slipId } = await request.json();
    console.log(slipId);
    await EmployeeSalarySlip.findByIdAndDelete(slipId);
    return new Response("Salary slip deleted successfully", { status: 200 });
  } catch (error) {
    return new Response("Failed to delete salary slip", { status: 500 });
  }
};
