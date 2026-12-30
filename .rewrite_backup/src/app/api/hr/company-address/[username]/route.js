import { connectMongoDB } from "../../../../../lib/mongodb";
import CompanyAddress from "../../../../../models/companyAddress";
import { getCurrentUser } from "../../../../../lib/getCurrentUser";

export const GET = async (request, { params }) => {
  if (!params || !params.username) {
    return new Response(JSON.stringify({ error: "Username is missing" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const username = params.username;
  const currentUser = await getCurrentUser();
  try {
    await connectMongoDB();
    const companyAddress = await CompanyAddress.find({
      username,
      client: currentUser.client,
    });

    return new Response(JSON.stringify(companyAddress), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Failed to fetch company address:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to fetch company address",
        details: error.message,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const POST = async (request) => {
  try {
    const {
      title,
      address,
      username,
      default: isDefault,
    } = await request.json();

    const currentUser = await getCurrentUser();

    await connectMongoDB();

    const newCompanyAddress = await CompanyAddress.create({
      title,
      address,
      username,
      default: isDefault,
      client: currentUser.client,
    });

    return new Response(JSON.stringify(newCompanyAddress), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Failed to create company address:", error);
    return new Response(
      JSON.stringify({ error: "Failed to create company address" }),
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
    const { id, title, address } = await request.json();

    const existingCompanyAddress = await CompanyAddress.findByIdAndUpdate(id);
    if (!existingCompanyAddress) {
      return new Response("Company address not found", { status: 404 });
    }

    existingCompanyAddress.title = title;
    existingCompanyAddress.address = address;
    await existingCompanyAddress.save();
    return new Response("Successfully updated the company address", {
      status: 200,
    });
  } catch (error) {
    return new Response("Failed to update company address", { status: 500 });
  }
};

export const DELETE = async (request) => {
  try {
    await connectMongoDB();
    const { id } = await request.json();

    const existingCompanyAddress = await CompanyAddress.findByIdAndDelete(id);
    if (!existingCompanyAddress) {
      return new Response("Company address not found", { status: 404 });
    }
    return new Response("Company address deleted successfully", {
      status: 200,
    });
  } catch (error) {
    return new Response("Failed to delete company address", { status: 500 });
  }
};
