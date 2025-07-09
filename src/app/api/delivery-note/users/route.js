import { connectMongoDB } from "../../../../lib/mongodb";
import { NextResponse } from "next/server";
import Users from "../../../../models/users";
import Customers from '../../../../models/customers'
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

    // Find users that match the query in email, name or phoneNumber
    const users = await Users.find({
      $and: [
        { client: currentUser.client },
        {
          $or: [
            { email: { $regex: regex } },
            { name: { $regex: regex } },
            { phoneNumber: { $regex: regex } },
          ],
        },
      ],
    });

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

    console.log('Found Customers:', customers.length);
    console.log('Customer Details:', customers.map(c => ({
      email: c.email,
      nameEnglish: c.name?.english,
      nameChinese: c.name?.chinese,
      phoneNumber: c.phoneNumber
    })));

    return NextResponse.json(
      { 
        message: "Fetched Users and Customers", 
        users,
        customers 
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