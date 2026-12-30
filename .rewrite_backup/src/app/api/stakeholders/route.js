import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Stakeholders from "../../../models/stakeholders";
import { getSession } from "../../../lib/session";
import BackendUser from "../../../models/BackendUser";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET(req) {
  try {
    await connectMongoDB();
    const session = await getSession();
    const currentUser = await BackendUser.findById(
      session.user ? session.user.id : ""
    );

    const url = new URL(req.url);
    const type = url.searchParams.get("type");

    const query = {};
    if (type) query.type = type;

    const stakeholders = await Stakeholders.find(query).sort({ createdAt: -1 });

    return NextResponse.json({ stakeholders }, { status: 200 });
  } catch (error) {
    console.error("Error fetching stakeholders:", error);
    return NextResponse.json(
      { message: "Failed to fetch stakeholders", error },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await connectMongoDB();
    const stakeholder = await req.json();

    const findIfExist = await Stakeholders.find({
      email: stakeholder.email,
      type: stakeholder.type,
    });

    if (!stakeholder.type) {
      return NextResponse.json(
        { message: "Stakeholder type is required" },
        { status: 400 }
      );
    }

    if (findIfExist.length > 0) {
      return NextResponse.json(
        {
          message: `Stakeholder with this email already exists as ${stakeholder.type}`,
        },
        { status: 500 }
      );
    }

    if (stakeholder.email === "") {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    // Validate additional contacts if present
    if (
      stakeholder.additionalContact &&
      stakeholder.additionalContact.length > 0
    ) {
      const hasIncompleteContacts = stakeholder.additionalContact.some(
        (contact) => !contact.name || !contact.phoneNumber
      );

      if (hasIncompleteContacts) {
        return NextResponse.json(
          {
            message:
              "Please fill in both name and phone number for all additional contacts",
          },
          { status: 400 }
        );
      }
    }

    const newStakeholder = await Stakeholders.create({
      ...stakeholder,
    });

    return NextResponse.json(
      { message: "Stakeholder created", stakeholder: newStakeholder },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating stakeholder:", error);
    return NextResponse.json(
      { message: "Failed to create stakeholder", error },
      { status: 500 }
    );
  }
}
