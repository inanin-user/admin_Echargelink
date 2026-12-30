import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/prospects").Prospect} Prospect */

/** @typedef {{ name: { english: string; chinese?: string }; email: string; address?: { english?: string; chinese?: string }; phoneNumber?: string }} ProspectPayload */

export async function GET(req) {
  try {
    const [rows] = await db.execute(`SELECT id AS _id, name, email, phoneNumber, address, client, created_at, updated_at FROM prospects WHERE client = ?`, ["Alalba"]);
    const prospects = rows;
    return NextResponse.json({ message: "Fetched Prospects", prospects }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Failed to fetch Prospects", error }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { email } = await req.json();
    const [result] = await db.execute(`DELETE FROM prospects WHERE email = ?`, [email]);
    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "No prospect found to delete" }, { status: 404 });
    }
    return NextResponse.json({ message: "prospect deleted successfully" });
  } catch (error) {
    console.error("Error deleting prospect:", error);
    return NextResponse.json({ message: "Failed to delete prospect", error }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await req.json();

    const [existing] = await db.execute(`SELECT 1 FROM prospects WHERE email = ? AND client = ?`, [user.email, "Alalba"]);
    if (existing.length > 0) {
      return NextResponse.json({ message: "Supplier already exists" }, { status: 500 });
    }

    if (!user.email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    const importUser = {
      name: JSON.stringify({ english: user.name.english, chinese: user.name.chinese }),
      email: user.email,
      address: JSON.stringify({ english: user.address?.english, chinese: user.address?.chinese }),
      phoneNumber: user.phoneNumber ?? "",
      client: "Alalba",
    };

    const [result] = await db.execute(`INSERT INTO prospects (name, email, phoneNumber, address, client) VALUES (?, ?, ?, ?, ?)`, [importUser.name, importUser.email, importUser.phoneNumber, importUser.address, importUser.client]);

    const newProspect = { ...importUser, _id: result.insertId };
    return NextResponse.json({ message: "Supplier created", prospect: newProspect }, { status: 201 });
  } catch (error) {
    console.error("Error creating prospect:", error);
    return NextResponse.json({ message: "Failed to create prospect", error }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { email, name, phoneNumber, address } = await request.json();

  try {
    if ((!name?.english && !name?.chinese)) {
      return NextResponse.json({ message: "Name is required" }, { status: 400 });
    }

    const updates = [];
    const params = [];
    if (name) {
      updates.push(`name = ?`);
      params.push(JSON.stringify({ english: name.english, chinese: name.chinese }));
    }
    if (phoneNumber !== undefined) {
      updates.push(`phoneNumber = ?`);
      params.push(phoneNumber);
    }
    if (address) {
      updates.push(`address = ?`);
      params.push(JSON.stringify({ english: address.english, chinese: address.chinese }));
    }
    params.push(email);

    const [result] = await db.execute(`UPDATE prospects SET ${updates.join(", ")} WHERE email = ?`, params);
    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "prospect not found" }, { status: 404 });
    }
    const [rows] = await db.execute(`SELECT id AS _id, name, email, phoneNumber, address, client, created_at, updated_at FROM prospects WHERE email = ?`, [email]);
    return NextResponse.json(rows[0], { status: 200 });
  } catch (error) {
    console.error("Error updating prospect:", error);
    return NextResponse.json({ message: "Failed to update prospect", error }, { status: 500 });
  }
}
