import { connectMongoDB } from "../../../../lib/mongodb";
import Settings from "@/models/settings";
import { NextResponse } from "next/server";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

// GET /api/settings/footer
export async function GET() {
  try {
    await connectMongoDB();
    const settings = await Settings.findOne({});
    console.log(settings)

    if (!settings) {
      return NextResponse.json({ footerColumns: [] }, { status: 404 });
    }

    return NextResponse.json({ footerColumns: settings.footerColumns || [] });
  } catch (error) {
    console.error("Error fetching footer settings:", error);
    return NextResponse.json(
      { error: "Error fetching footer settings" },
      { status: 500 }
    );
  }
}

// PUT /api/settings/footer
export async function PUT(request) {
  try {
    const { footerColumns } = await request.json();
    await connectMongoDB();

    const settings = await Settings.findOne({});

    if (!settings) {
      // Create new settings if they don't exist
      const newSettings = new Settings({ footerColumns });
      await newSettings.save();
      return NextResponse.json({ success: true, footerColumns });
    }

    // Update existing settings
    settings.footerColumns = footerColumns;
    await settings.save();

    return NextResponse.json({ success: true, footerColumns });
  } catch (error) {
    console.error("Error updating footer settings:", error);
    return NextResponse.json(
      { error: "Error updating footer settings" },
      { status: 500 }
    );
  }
}
