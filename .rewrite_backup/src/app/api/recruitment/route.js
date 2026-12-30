import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";
import Job from "../../../models/job";

export async function GET(req) {
  try {
    const currentUser = await getCurrentUser();
    await connectMongoDB();
    const jobs = await Job.find({ client: currentUser.client }).sort({
      createdAt: -1,
    });
    return NextResponse.json(
      { message: "Fetched jobs", jobs },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Failed to fetch jobs", error: err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    await connectMongoDB();

    const result = await Job.deleteMany({ _id: { $in: ids } });
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { message: "No jobs found to delete" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        message: `${result.deletedCount} job(s) deleted successfully`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting jobs:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectMongoDB();
    const data = await req.json();
    const currentUser = await getCurrentUser();

    const job = Job.create({ ...data, client: currentUser.client });

    if (!job) {
      return NextResponse.json(
        { message: "Failed to create job" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Job created successfully", job },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating job:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
