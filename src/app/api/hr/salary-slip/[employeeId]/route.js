import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import EmployeeSalarySlip from "../../../../../models/employeeSalarySlip";
import { connectMongoDB } from "../../../../../lib/mongodb";

export const GET = async (request, { params }) => {
  const { employeeId } = params;
  const currentUser = await getCurrentUser();

  try {
    await connectMongoDB();
    const salarySlips = await EmployeeSalarySlip.find({
      employeeId: employeeId,
      client: currentUser.client,
    });
    return new Response(JSON.stringify(salarySlips), { status: 200 });
  } catch (error) {
    return new Response("Failed to fetch salary slips", { status: 500 });
  }
};

export const POST = async (request) => {
  try {
    await connectMongoDB();
    const salarySlipData = await request.json();
    const currentUser = await getCurrentUser();

    // Basic validation
    if (!salarySlipData.employeeId || !salarySlipData.title) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const newSalarySlip = await EmployeeSalarySlip.create({
      ...salarySlipData,
      client: currentUser.client,
    });
    return new Response(JSON.stringify(newSalarySlip), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error saving salary slip:", error);
    return new Response(
      JSON.stringify({ error: "Failed to save salary slip" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
