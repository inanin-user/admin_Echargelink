import { connectMongoDB } from "../../../../lib/mongodb";
import BackendUser from "@/models/BackendUser";
import { NextResponse } from "next/server";

export async function DELETE(req) {
  try {
    await connectMongoDB();
    const { ids } = await req.json();
    const result = await BackendUser.deleteMany({ _id: { $in: ids } });

    if (result.deletedCount > 0) {
      return NextResponse.json(
        { message: `Successfully deleted ${result.deletedCount} accounts` },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { message: "No categories were deleted" },
        { status: 404 }
      );
    }
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
