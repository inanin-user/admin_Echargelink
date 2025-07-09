import { connectMongoDB } from "../../../../lib/mongodb";
import { NextResponse } from "next/server";
import Notifications from "../../../../models/notifications";

export async function PATCH(req, { params }) {
  const { id } = params; // This is the ID of the user or context
  const { notificationId } = await req.json(); // This is the ID of the notification to update

  try {
    await connectMongoDB();

    // Update the notification by adding the id to the read array
    const result = await Notifications.updateOne(
      { _id: notificationId }, // Find the notification by its ID
      { $addToSet: { read: id } } // Add the id to the read array (avoids duplicates)
    );

    if (result.modifiedCount === 0) {
      return NextResponse.json(
        { message: "No notification was updated" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Notification marked as read" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to set notification as read", error },
      { status: 500 }
    );
  }
}

export async function GET(req, { params }) {
  console.log(params);
  const { id } = params; // Assuming the id is passed in the params
  try {
    await connectMongoDB();

    // Filter notifications based on the presence of the id in deleted and read arrays
    const notifications = await Notifications.find({
      $or: [{ deleted: { $ne: id } }],
    }).sort({ createdAt: -1 });

    return NextResponse.json(
      {
        message: "Fetched filtered notifications",
        notifications,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch notifications", error },
      { status: 500 }
    );
  }
}
