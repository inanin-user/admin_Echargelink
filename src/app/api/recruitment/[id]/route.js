import { connectMongoDB } from "../../../../lib/mongodb";
import Job from "../../../../models/job";
import { NextResponse } from "next/server";

export async function GET(req, { params }) {
  await connectMongoDB();
  const { id } = params;
  const job = await Job.findById(id);

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  return NextResponse.json(job);
}

export async function PATCH(req, { params }) {
  try {
    await connectMongoDB();
    const { id } = params;
    const {
      position,
      education,
      experience,
      startDate,
      endDate,
      companyProfile,
      responsibility,
      requirement,
      status,
    } = await req.json();

    const job = await Job.findById(id);
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      id,
      {
        position,
        education,
        experience,
        startDate,
        endDate,
        companyProfile,
        responsibility,
        requirement,
        status,
      },
      { new: true }
    );

    if (!updatedJob) {
      return NextResponse.json(
        { error: "Failed to update job" },
        { status: 500 }
      );
    }

    return NextResponse.json(updatedJob, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
