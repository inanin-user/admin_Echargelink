import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/stakeholderType").Row} StakeholderTypeRow */
/** @typedef {import("@/mysql_types/stakeholders").Row} StakeholderRow */

// Delete a stakeholder type and all associated stakeholders
export async function DELETE(req, { params }) {
  try {
    const { name } = params;

    // First, find all stakeholders with this type to handle image deletion
    const [stakeholdersToDelete] = await db.query(
      `SELECT id, image FROM stakeholders WHERE type = ?`,
      [name]
    );

    // Track successful and failed image deletions
    const imageResults = {
      processed: 0,
      success: 0,
      failed: 0
    };

    // Process image deletion for all found stakeholders
    for (const stakeholder of stakeholdersToDelete) {
      if (stakeholder.image) {
        // Extract the filename from the image path
        const fileName = stakeholder.image.split('/').pop();
        if (fileName) {
          imageResults.processed++;
          try {
            const response = await fetch(
              `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/stakeholders/image?fileName=${encodeURIComponent(fileName)}`,
              {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
              }
            );
            if (response.ok) {
              const data = await response.json();
              if (data.deleted) {
                imageResults.success++;
              } else {
                imageResults.failed++;
                console.warn(`Image not found for stakeholder ${stakeholder.id}: ${fileName}`);
              }
            } else {
              imageResults.failed++;
              console.warn(`Failed to delete image for stakeholder ${stakeholder.id}: ${fileName}, Status: ${response.status}`);
            }
          } catch (imageError) {
            imageResults.failed++;
            console.error(`Error deleting image for stakeholder ${stakeholder.id}:`, imageError);
          }
        }
      }
    }

    // Delete the stakeholder type
    const [typeResult] = await db.query(
      `DELETE FROM stakeholder_types WHERE name = ?`,
      [name]
    );

    if (!typeResult.affectedRows) {
      return NextResponse.json(
        { message: "Stakeholder type not found" },
        { status: 404 }
      );
    }

    // Delete all stakeholders with this type
    const [stakeholderResult] = await db.query(
      `DELETE FROM stakeholders WHERE type = ?`,
      [name]
    );

    return NextResponse.json(
      {
        message: "Stakeholder type and associated stakeholders deleted successfully",
        typeDeleted: true,
        stakeholdersDeleted: stakeholderResult.affectedRows,
        imageResults
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting stakeholder type:", error);
    return NextResponse.json(
      { message: "Failed to delete stakeholder type", error },
      { status: 500 }
    );
  }
}
