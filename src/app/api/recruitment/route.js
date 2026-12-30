import db from "@/lib/db";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";

/** @typedef {import("@/mysql_types/job").Row} JobRow */
/** @typedef {import("@/mysql_types/job").Payload} JobPayload */

export async function GET(req) {
  try {
    const currentUser = await getCurrentUser();
    const [rows] = await db.query(`SELECT id AS _id, client, position, education, experience, company_profile, responsibility, requirement, status, start_date, end_date, created_at, updated_at FROM jobs WHERE client = ? ORDER BY created_at DESC`, [currentUser.client]);
    const jobs = /** @type {JobRow[]} */ (rows);
    return NextResponse.json({ message: "Fetched jobs", jobs }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ message: "Failed to fetch jobs", error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ message: "No ids provided" }, { status: 400 });
    }
    const placeholders = ids.map(() => "?").join(", ");
    const result = await db.execute(`DELETE FROM jobs WHERE id IN (${placeholders})`, ids);
    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "No jobs found to delete" }, { status: 404 });
    }
    return NextResponse.json({ message: `${result.affectedRows} job(s) deleted successfully` }, { status: 200 });
  } catch (error) {
    console.error("Error deleting jobs:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const data = /** @type {JobPayload} */ (await req.json());
    const currentUser = await getCurrentUser();
    const [result] = await db.execute(`INSERT INTO jobs (client, position, education, experience, company_profile, responsibility, requirement, status, start_date, end_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`, [currentUser.client, data.position, data.education ?? "", data.experience ?? "", data.companyProfile ?? "", data.responsibility ?? "", data.requirement ?? "", data.status, data.startDate, data.endDate]);
    if (!result || !result.insertId) {
      return NextResponse.json({ message: "Failed to create job" }, { status: 500 });
    }
    const job = { _id: result.insertId, ...data, client: currentUser.client, status: data.status, startDate: data.startDate, endDate: data.endDate, createdAt: new Date(), updatedAt: new Date() };
    return NextResponse.json({ message: "Job created successfully", job }, { status: 201 });
  } catch (error) {
    console.error("Error creating job:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
