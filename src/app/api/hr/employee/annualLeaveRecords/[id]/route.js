// import AnnualLeaveRecord from "@/models/annualLeaveRecord";
import AnnualLeaveRecord from "../../../../../../models/annualLeaveRecord"
import { connectMongoDB } from "../../../../../../lib/mongodb";
import mongoose from "mongoose";

export const GET = async (request, { params }) => {
  const { id } = params;
  try {
    await connectMongoDB();
    const currentYear = new Date().getFullYear();

    const objectId = new mongoose.Types.ObjectId(id);

    const annualLeaveRecord = await AnnualLeaveRecord.find({
      employeeId: objectId,
      year: currentYear,
    });

    return new Response(JSON.stringify(annualLeaveRecord), { status: 200 });
  } catch (error) {
    console.error("Error fetching annual leave record:", error); // Log the error
    return new Response("Failed to fetch employee", { status: 500 });
  }
};

export const PATCH = async (request, { params }) => {
  try {
    const { year, employeeId, leaveUsed, leaveBalance } = await request.json();
    await connectMongoDB();

    const objectId = new mongoose.Types.ObjectId(employeeId);

    const existingAnnualLeaveRecord = await AnnualLeaveRecord.findOne({
      employeeId: objectId,
      year: year,
    });

    if (!existingAnnualLeaveRecord) {
      return new Response("Annual leave record not found", { status: 404 });
    }

    existingAnnualLeaveRecord.leaveUsed = leaveUsed;
    existingAnnualLeaveRecord.leaveBalance = leaveBalance;

    await existingAnnualLeaveRecord.save();

    return new Response("Successfully updated the annual leave record", {
      status: 200,
    });
  } catch (error) {
    console.error("Error updating annual leave record:", error);
    return new Response(
      `Error updating annual leave record: ${error.message}`,
      {
        status: 500,
      }
    );
  }
};
