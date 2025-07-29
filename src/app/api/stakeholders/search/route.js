import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import BackendUser from "../../../../models/BackendUser";
import Stakeholders from "../../../../models/stakeholders";

export async function GET(request) {
  try {
    await connectMongoDB();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");
    const type = searchParams.get("type");

    if (!query) {
      return NextResponse.json({
        users: [],
        stakeholders: [],
      });
    }

    // Find stakeholders that match the query without client filtering
    const stakeholderQuery = {
      $or: [
        { "name.english": { $regex: query, $options: "i" } },
        { "name.chinese": { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
        { phoneNumber: { $regex: query, $options: "i" } },
      ],
    };
    
    // Add type filter if provided
    if (type) {
      stakeholderQuery.type = type;
    }

    // Find stakeholders
    const stakeholders = await Stakeholders.find(stakeholderQuery)
      .sort({ createdAt: -1 })
      .limit(10);

    // Find backend users that match the query without client filtering
    const users = await BackendUser.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
      ],
    }).limit(10);

    const formattedUsers = users.map((user) => ({
      name: user.name,
      email: user.email,
      _id: user._id,
    }));

    return NextResponse.json({
      users: formattedUsers,
      stakeholders,
    });
  } catch (error) {
    console.error("Error searching stakeholders:", error);
    return NextResponse.json(
      { message: "Error searching stakeholders", error: error.message },
      { status: 500 }
    );
  }
} 