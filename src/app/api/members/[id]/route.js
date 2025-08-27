import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Users from "../../../../models/users";
import { getSession } from "../../../../lib/session";
import BackendUser from "../../../../models/BackendUser";

export async function PUT(req, { params }) {
  await connectMongoDB();
  // const session = await getSession();
  // const currentUser = await BackendUser.findById(
  //   session.user ? session.user.id : ""
  // );

  try {
    const { id } = params;
    const memberData = await req.json();

    // Check if another user already has this phone number
    if (memberData.phoneNumber) {
      const existingUserWithSamePhone = await Users.findOne({
        phoneNumber: memberData.phoneNumber,
        _id: { $ne: id }, // Exclude the current user being updated
      });

      if (existingUserWithSamePhone) {
        return NextResponse.json(
          { message: "Phone number already exists for another member" },
          { status: 409 } // 409 Conflict
        );
      }
    }

    // Keep only the fields that are in the user model
    const updatedMember = await Users.findByIdAndUpdate(
      id,
      {
        name: memberData.name,
        email: memberData.email,
        phoneNumber: memberData.phoneNumber,
        address: memberData.address,
        additionalContact: memberData.additionalContact,
        image: memberData.image,
        points: memberData.points,
      },
      { new: true }
    );

    if (!updatedMember) {
      return NextResponse.json(
        { message: "Member not found or you don't have permission" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Member updated successfully", user: updatedMember },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating member:", error);
    return NextResponse.json(
      { message: "Failed to update member", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  await connectMongoDB();
  const session = await getSession();
  const currentUser = await BackendUser.findById(
    session.user ? session.user.id : ""
  );

  try {
    const { id } = params;

    const deletedMember = await Users.findOneAndDelete({
      _id: id,
      client: currentUser.client,
    });

    if (!deletedMember) {
      return NextResponse.json(
        { message: "Member not found or you don't have permission" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Member deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting member:", error);
    return NextResponse.json(
      { message: "Failed to delete member", error: error.message },
      { status: 500 }
    );
  }
}
