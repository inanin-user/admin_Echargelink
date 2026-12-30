import db from "@/lib/db";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/notifications").NotificationRow} NotificationRow */

export async function PATCH(req, { params }) {
  const { id } = params;
  const { notificationId } = await req.json();

  try {
    // Update the notification by adding the id to the read array
    const [result] = await db.query(
      `UPDATE notifications
       SET read = JSON_ARRAY_APPEND(read, '$', ?)
       WHERE id = ?
         AND NOT JSON_CONTAINS(read, JSON_ARRAY(?))`,
      [id, notificationId, id]
    );

    if (result.affectedRows === 0) {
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
  const { id } = params;
  try {
    const [notifications] = await db.query(
      `SELECT id AS _id, title, description, read, deleted, url, type, created_at, updated_at
       FROM notifications
       WHERE NOT JSON_CONTAINS(deleted, JSON_ARRAY(?))
       ORDER BY created_at DESC`,
      [id]
    );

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
