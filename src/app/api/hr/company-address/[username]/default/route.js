import { connectMongoDB } from "@/lib/mongodb";
import CompanyAddress from "../../../../../../models/companyAddress";
import { getCurrentUser } from "../../../../../../lib/getCurrentUser";

export const GET = async (req, { params }) => {
  try {
    const { username } = params;
    const currentUser = await getCurrentUser();

    await connectMongoDB();
    const defaultAddress = await CompanyAddress.findOne({
      username,
      default: true,
      client: currentUser.client,
    });

    console.log(defaultAddress)

    if (!defaultAddress) {
      return new Response(
        JSON.stringify({ message: "No default address found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    return new Response(JSON.stringify(defaultAddress), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error fetching default address:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to fetch default address",
        details: error.message,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const PATCH = async (request) => {
  try {
    await connectMongoDB();
    const { id, username } = await request.json();
    const currentUser = await getCurrentUser();

    const previousDefaultAddress = await CompanyAddress.findOne({
      username,
      default: true,
      client: currentUser.client,
    });

    if (previousDefaultAddress) {
      await CompanyAddress.findByIdAndUpdate(previousDefaultAddress._id, {
        default: false,
      });
    }

    // Update the new default address
    const updatedAddress = await CompanyAddress.findByIdAndUpdate(
      id,
      { default: true },
      { new: true }
    );

    return new Response(JSON.stringify(updatedAddress), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error updating default address:", error);
    return new Response(
      JSON.stringify({ error: "Failed to update default address" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
