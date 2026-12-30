import { connectMongoDB } from "../../../../lib/mongodb";
import { NextResponse } from "next/server";
import Customers from "../../../../models/customers";
import Suppliers from "../../../../models/suppliers";
import Prospects from "../../../../models/prospects";
import BackendUser from "../../../../models/BackendUser";
import { getSession } from "../.././../../lib/session";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");

  await connectMongoDB();

  const session = await getSession();
  const currentUser = await BackendUser.findById(
    session.user ? session.user.id : ""
  );

  try {
    // Create a regex to search across multiple fields
    const regex = new RegExp(query, "i"); // 'i' for case-insensitive

    // Find customers that match the query in email, name or phoneNumber
    const customers = await Customers.find({
      $and: [
        { client: currentUser.client },
        {
          $or: [
            { email: { $regex: regex } },
            { "name.english": { $regex: regex } },
            { "name.chinese": { $regex: regex } },
            { phoneNumber: { $regex: regex } },
          ],
        },
      ],
    });

    const suppliers = await Suppliers.find({
      $and: [
        { client: currentUser.client },
        {
          $or: [
            { email: { $regex: regex } },
            { "name.english": { $regex: regex } },
            { "name.chinese": { $regex: regex } },
            { phoneNumber: { $regex: regex } },
          ],
        },
      ],
    });

    const prospects = await Prospects.find({
      $and: [
        { client: currentUser.client },
        {
          $or: [
            { email: { $regex: regex } },
            { "name.english": { $regex: regex } },
            { "name.chinese": { $regex: regex } },
            { phoneNumber: { $regex: regex } },
          ],
        },
      ],
    });

    return NextResponse.json(
      {
        message: "Fetched Users and Customers",
        customers,
        suppliers,
        prospects,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Users and Customers", error },
      { status: 500 }
    );
  }
}
