import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";
import Log from "../../../models/Log";
export async function GET(req) {
  try {
    const currentUser = await getCurrentUser();
    await connectMongoDB();
    const logs = await Log.find({ client: currentUser.client }).sort({
      createdAt: -1,
    });
    return NextResponse.json(
      { message: "Fetched logs", logs },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Failed to fetch logs", error: err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();
    const result = await Log.deleteMany({ _id: { $in: ids } });
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { message: "No logs found to delete" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        message: `${result.deletedCount} log(s) deleted successfully`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting logs:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
