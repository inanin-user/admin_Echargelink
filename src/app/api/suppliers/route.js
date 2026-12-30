import { NextResponse } from "next/server";
import db from "@/lib/db";
/** @typedef {import("@/mysql_types/suppliers").SupplierRow} SupplierRow */
/** @typedef {import("@/mysql_types/suppliers").SupplierPayload} SupplierPayload */

export async function GET(req) {
  const conn = await db.getConnection();
  try {
    const [suppliers] = await conn.execute(`SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, supplierImage, created_at, updated_at FROM suppliers WHERE client = ?`, ["Alalba"]);
    return NextResponse.json({ message: "Fetched Suppliers", suppliers }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Failed to fetch Suppliers", error }, { status: 500 });
  } finally {
    conn.release();
  }
}

export async function DELETE(req) {
  const conn = await db.getConnection();
  try {
    const { email } = await req.json();
    const [result] = await conn.execute(`DELETE FROM suppliers WHERE email = ?`, [email]);
    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "No supplier found to delete" }, { status: 404 });
    }
    return NextResponse.json({ message: "supplier deleted successfully" });
  } catch (error) {
    console.error("Error deleting supplier:", error);
    return NextResponse.json({ message: "Failed to delete supplier", error }, { status: 500 });
  } finally {
    conn.release();
  }
}

export async function POST(req) {
  const conn = await db.getConnection();
  try {
    const user = await req.json();
    const [existing] = await conn.execute(`SELECT id FROM suppliers WHERE email = ? AND client = ?`, [user.email, "Alalba"]);
    if (existing.length > 0) {
      return NextResponse.json({ message: "Supplier already exists" }, { status: 500 });
    }
    if (user.email === "") {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }
    const hasIncompleteContacts = user.additionalContact.some(contact => !contact.name || !contact.phoneNumber);
    if (hasIncompleteContacts) {
      return NextResponse.json({ message: "Please fill in both name and phone number for all additional contacts" }, { status: 400 });
    }
    const importUser = {
      name: JSON.stringify({ english: user.name.english, chinese: user.name.chinese }),
      email: user.email,
      address: JSON.stringify({ english: user.address.english, chinese: user.address.chinese }),
      phoneNumber: user.phoneNumber,
      client: "Alalba",
      additionalContact: JSON.stringify(user.additionalContact),
      supplierImage: user.supplierImage,
    };
    const [result] = await conn.execute(`INSERT INTO suppliers (name, email, address, phoneNumber, client, additionalContact, supplierImage) VALUES (?, ?, ?, ?, ?, ?, ?)`, [importUser.name, importUser.email, importUser.address, importUser.phoneNumber, importUser.client, importUser.additionalContact, importUser.supplierImage]);
    const [newSupplierRow] = await conn.execute(`SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, supplierImage, created_at, updated_at FROM suppliers WHERE id = ?`, [result.insertId]);
    return NextResponse.json({ message: "Supplier created", supplier: newSupplierRow[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating supplier:", error);
    return NextResponse.json({ message: "Failed to create supplier", error }, { status: 500 });
  } finally {
    conn.release();
  }
}

export async function PATCH(request) {
  const { email, name, phoneNumber, address, additionalContact, supplierImage } = await request.json();
  const conn = await db.getConnection();
  try {
    if (name.english === "" && name.chinese === "") {
      return NextResponse.json({ message: "Name is required" }, { status: 400 });
    }
    const hasIncompleteContacts = additionalContact.some(contact => !contact.name || !contact.phoneNumber);
    if (hasIncompleteContacts) {
      return NextResponse.json({ message: "Please fill in both name and phone number for all additional contacts" }, { status: 400 });
    }
    const [result] = await conn.execute(`UPDATE suppliers SET name = ?, phoneNumber = ?, address = ?, additionalContact = ?, supplierImage = ? WHERE email = ?`, [JSON.stringify(name), phoneNumber, JSON.stringify(address), JSON.stringify(additionalContact), supplierImage, email]);
    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "supplier not found" }, { status: 404 });
    }
    const [updated] = await conn.execute(`SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, supplierImage, created_at, updated_at FROM suppliers WHERE email = ?`, [email]);
    return NextResponse.json(updated[0], { status: 200 });
  } catch (error) {
    console.error("Error updating supplier:", error);
    return NextResponse.json({ message: "Failed to update supplier", error }, { status: 500 });
  } finally {
    conn.release();
  }
}
