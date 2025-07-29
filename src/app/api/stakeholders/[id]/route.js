import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Stakeholders from "../../../../models/stakeholders";

// Get a specific stakeholder
export async function GET(req, { params }) {
  try {
    await connectMongoDB();
    const { id } = params;

    const stakeholder = await Stakeholders.findById(id);
    if (!stakeholder) {
      return NextResponse.json(
        { message: "Stakeholder not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ stakeholder }, { status: 200 });
  } catch (error) {
    console.error("Error fetching stakeholder:", error);
    return NextResponse.json(
      { message: "Failed to fetch stakeholder", error },
      { status: 500 }
    );
  }
}

// Update a stakeholder
export async function PUT(req, { params }) {
  try {
    await connectMongoDB();
    const { id } = params;
    const updates = await req.json();

    // Remove _id from updates to prevent MongoDB error
    const { _id, ...updatesWithoutId } = updates;

    const updatedStakeholder = await Stakeholders.findByIdAndUpdate(
      id,
      { $set: updatesWithoutId },
      { new: true }
    );

    if (!updatedStakeholder) {
      return NextResponse.json(
        { message: "Stakeholder not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Stakeholder updated", stakeholder: updatedStakeholder },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating stakeholder:", error);
    return NextResponse.json(
      { message: "Failed to update stakeholder", error },
      { status: 500 }
    );
  }
}

// Delete a stakeholder
export async function DELETE(req, { params }) {
  try {
    await connectMongoDB();
    const { id } = params;

    const stakeholder = await Stakeholders.findById(id);

    if (!stakeholder) {
      return NextResponse.json(
        { message: "Stakeholder not found" },
        { status: 404 }
      );
    }

    if (stakeholder.image) {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/stakeholders/image?fileName=${encodeURIComponent(stakeholder.image)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        }
      );
      if (!response.ok) {
        console.error("Error deleting image:", response.statusText);
      }
    }

    const deletedStakeholder = await Stakeholders.findByIdAndDelete(id);

    if (!deletedStakeholder) {
      return NextResponse.json(
        { message: "Stakeholder not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Stakeholder deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting stakeholder:", error);
    return NextResponse.json(
      { message: "Failed to delete stakeholder", error },
      { status: 500 }
    );
  }
}
