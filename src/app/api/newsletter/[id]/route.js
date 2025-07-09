import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import NewsLetter from "../../../../models/newsletter";
import { getCurrentUser } from "../../../../lib/getCurrentUser";

export async function GET(req, { params }) {
  const { id } = params;
  const currentUser = await getCurrentUser();
  await connectMongoDB();

  try {
    const newsletter = await NewsLetter.findById(id);

    if (!newsletter) {
      return NextResponse.json(
        { error: "Newsletter not found" },
        { status: 404 }
      );
    }
    if (newsletter.username !== currentUser.username) {
      return NextResponse.json(
        { error: "Unauthorized to view this newsletter" },
        { status: 401 }
      );
    }
    return NextResponse.json(
      {
        newsletter,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error fetching newsletter:", err);
    return NextResponse.json(
      { error: "An error occurred while fetching newsletter" },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  const { id } = params;
  const currentUser = await getCurrentUser();
  await connectMongoDB();
  try {
    const newsletter = await NewsLetter.findById(id);
    if (!newsletter) {
      return NextResponse.json(
        { error: "Newsletter not found" },
        { status: 404 }
      );
    }
    if (newsletter.username !== currentUser.username) {
      return NextResponse.json(
        { error: "Unauthorized to view this newsletter" },
        { status: 401 }
      );
    }
    const deleteNewsletter = await NewsLetter.findByIdAndDelete(id);
    if (!deleteNewsletter) {
      return NextResponse.json(
        { error: "Failed to delete newsletter" },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { message: "Newsletter deleted successfully" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error deleting newsletter:", err);
    return NextResponse.json(
      { error: "An error occurred while deleting newsletter" },
      { status: 500 }
    );
  }
}
