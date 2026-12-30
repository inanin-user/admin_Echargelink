import { NextResponse } from "next/server";
import db from "@/lib/db";

/**
 * @typedef {import("@/mysql_types/stakeholders").Stakeholder} Stakeholder
 * @typedef {import("@/mysql_types/stakeholders").StakeholderUpdate} StakeholderUpdate
 */

// Get a specific stakeholder
export async function GET(req, { params }) {
  try {
    const { id } = params;
    const [rows] = await db.query(
      `SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, image, type, created_at, updated_at FROM stakeholders WHERE id = ?`,
      [id]
    );
    const stakeholder = rows[0];
    if (!stakeholder) {
      return NextResponse.json({ message: "Stakeholder not found" }, { status: 404 });
    }
    return NextResponse.json({ stakeholder }, { status: 200 });
  } catch (error) {
    console.error("Error fetching stakeholder:", error);
    return NextResponse.json({ message: "Failed to fetch stakeholder", error }, { status: 500 });
  }
}

// Update a stakeholder
export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const updates = await req.json();
    const { _id, ...updatesWithoutId } = updates;
    const fields = [];
    const values = [];
    if (updatesWithoutId.email !== undefined) {
      fields.push("email = ?");
      values.push(updatesWithoutId.email);
    }
    if (updatesWithoutId.name !== undefined) {
      fields.push("name = ?");
      values.push(JSON.stringify(updatesWithoutId.name));
    }
    if (updatesWithoutId.phoneNumber !== undefined) {
      fields.push("phoneNumber = ?");
      values.push(updatesWithoutId.phoneNumber);
    }
    if (updatesWithoutId.address !== undefined) {
      fields.push("address = ?");
      values.push(JSON.stringify(updatesWithoutId.address));
    }
    if (updatesWithoutId.client !== undefined) {
      fields.push("client = ?");
      values.push(updatesWithoutId.client);
    }
    if (updatesWithoutId.additionalContact !== undefined) {
      fields.push("additionalContact = ?");
      values.push(JSON.stringify(updatesWithoutId.additionalContact));
    }
    if (updatesWithoutId.image !== undefined) {
      fields.push("image = ?");
      values.push(updatesWithoutId.image);
    }
    if (updatesWithoutId.type !== undefined) {
      fields.push("type = ?");
      values.push(updatesWithoutId.type);
    }
    if (fields.length === 0) {
      return NextResponse.json({ message: "No valid fields to update" }, { status: 400 });
    }
    values.push(id);
    const [result] = await db.query(`UPDATE stakeholders SET ${fields.join(", ")} WHERE id = ?`, values);
    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "Stakeholder not found" }, { status: 404 });
    }
    const [updatedRows] = await db.query(
      `SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, image, type, created_at, updated_at FROM stakeholders WHERE id = ?`,
      [id]
    );
    const updatedStakeholder = updatedRows[0];
    return NextResponse.json({ message: "Stakeholder updated", stakeholder: updatedStakeholder }, { status: 200 });
  } catch (error) {
    console.error("Error updating stakeholder:", error);
    return NextResponse.json({ message: "Failed to update stakeholder", error }, { status: 500 });
  }
}

// Delete a stakeholder
export async function DELETE(req, { params }) {
  try {
    const { id } = params;
    const [rows] = await db.query(`SELECT image FROM stakeholders WHERE id = ?`, [id]);
    const stakeholder = rows[0];
    if (!stakeholder) {
      return NextResponse.json({ message: "Stakeholder not found" }, { status: 404 });
    }
    if (stakeholder.image) {
      const response = await fetch(`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/stakeholders/image?fileName=${encodeURIComponent(stakeholder.image)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        console.error("Error deleting image:", response.statusText);
      }
    }
    const [deleteResult] = await db.query(`DELETE FROM stakeholders WHERE id = ?`, [id]);
    if (deleteResult.affectedRows === 0) {
      return NextResponse.json({ message: "Stakeholder not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Stakeholder deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting stakeholder:", error);
    return NextResponse.json({ message: "Failed to delete stakeholder", error }, { status: 500 });
  }
}
