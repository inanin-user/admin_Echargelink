import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "../../../lib/session";

/** @typedef {import("@/mysql_types/backendUser").BackendUserRow} BackendUserRow */
/** @typedef {import("@/mysql_types/stakeholders").StakeholderRow} StakeholderRow */

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

/** @typedef {import("@/mysql_types/stakeholders").StakeholderRow} StakeholderRow */

function parseAdditionalContact(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * @param {StakeholderRow} row
 */
function mapStakeholderRow(row) {
  return {
    _id: String(row.id ?? ""),
    email: row.email ?? "",
    name: {
      english: row.name_english ?? "",
      chinese: row.name_chinese ?? "",
    },
    phoneNumber: row.phone_number ?? "",
    address: {
      english: row.address_english ?? "",
      chinese: row.address_chinese ?? "",
    },
    image: row.image ?? "",
    additionalContact: parseAdditionalContact(row.additionalContact),
    client: row.client ?? "",
    type: row.type ?? "",
  };
}

/**
 * GET /api/stakeholders?type=... - fetch stakeholders
 */
export async function GET(req) {
  try {
    const session = await getSession();
    const currentUser = session?.user?.id
      ? await db.query("SELECT * FROM backend_users WHERE id = ?", [session.user.id])
      : [];

    const url = new URL(req.url);
    const type = url.searchParams.get("type");

    let query = "SELECT * FROM stakeholders";
    const params = [];
    if (type) {
      query += " WHERE type = ?";
      params.push(type);
    }
    query += " ORDER BY created_at DESC";

    const [stakeholderRows] = await db.query(query, params);
    const rows = /** @type {StakeholderRow[]} */ (stakeholderRows);
    const stakeholders = rows.map(mapStakeholderRow);
    return NextResponse.json({ stakeholders } , { status: 200 });
  } catch (error) {
    console.error("Error fetching stakeholders:", error);
    return NextResponse.json(
      { message: "Failed to fetch stakeholders", error },
      { status: 500 }
    );
  }
}

/**
 * POST /api/stakeholders - create a new stakeholder
 */
export async function POST(req) {
  try {
    const stakeholder = await req.json();

    if (!stakeholder.type) {
      return NextResponse.json(
        { message: "Stakeholder type is required" },
        { status: 400 }
      );
    }

    const findIfExist = await db.query(
      "SELECT * FROM stakeholders WHERE email = ? AND type = ?",
      [stakeholder.email, stakeholder.type]
    );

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

    const result = await db.query(
      "INSERT INTO stakeholders (email, name_english, name_chinese, phoneNumber, address_english, address_chinese, client, additionalContact, image, type) VALUES (?,?,?,?,?,?,?,?,?,?)",
      [
        stakeholder.email,
        stakeholder.name?.english || null,
        stakeholder.name?.chinese || null,
        stakeholder.phoneNumber || null,
        stakeholder.address?.english || null,
        stakeholder.address?.chinese || null,
        stakeholder.client || null,
        JSON.stringify(stakeholder.additionalContact || []),
        stakeholder.image || null,
        stakeholder.type,
      ]
    );

    const newStakeholder = {
      ...stakeholder,
      id: result.insertId,
    };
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
