import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import StakeholderType from "../../../../models/stakeholderType";
import Stakeholders from "../../../../models/stakeholders";

// Delete a stakeholder type and all associated stakeholders
export async function DELETE(req, { params }) {
  try {
    await connectMongoDB();
    const { name } = params;

    // First, find all stakeholders with this type to handle image deletion
    const stakeholdersToDelete = await Stakeholders.find({
      type: name,
    });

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
            // Call the image deletion API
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
                console.warn(`Image not found for stakeholder ${stakeholder._id}: ${fileName}`);
              }
            } else {
              imageResults.failed++;
              console.warn(`Failed to delete image for stakeholder ${stakeholder._id}: ${fileName}, Status: ${response.status}`);
            }
          } catch (imageError) {
            imageResults.failed++;
            console.error(`Error deleting image for stakeholder ${stakeholder._id}:`, imageError);
          }
        }
      }
    }

    // Delete the stakeholder type
    const typeResult = await StakeholderType.deleteOne({
      name,
    });

    if (typeResult.deletedCount === 0) {
      return NextResponse.json(
        { message: "Stakeholder type not found" },
        { status: 404 }
      );
    }

    // Delete all stakeholders with this type
    const stakeholderResult = await Stakeholders.deleteMany({
      type: name,
    });

    return NextResponse.json(
      {
        message: "Stakeholder type and associated stakeholders deleted successfully",
        typeDeleted: true,
        stakeholdersDeleted: stakeholderResult.deletedCount,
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
