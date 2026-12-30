import db from "@/lib/db";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/job").Job} Job */

/**
 * @param {Request} req
 * @param {{ params: { id: string } }} context
 */
export async function GET(req, { params }) {
  const { id } = params;
  const [rows] = await db.query('SELECT * FROM jobs WHERE id = ?', [id]);
  const job = rows[0];
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }
  return NextResponse.json(job);
}

/**
 * @param {Request} req
 * @param {{ params: { id: string } }} context
 */
export async function PATCH(req, { params }) {
  try {
    const { id } = params;
    const {
      position,
      education,
      experience,
      startDate,
      endDate,
      companyProfile,
      responsibility,
      requirement,
      status,
    } = await req.json();

    const [existing] = await db.query('SELECT * FROM jobs WHERE id = ?', [id]);
    if (!existing) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const [result] = await db.query(
      `UPDATE jobs SET position = ?, education = ?, experience = ?, start_date = ?, end_date = ?, company_profile = ?, responsibility = ?, requirement = ?, status = ? WHERE id = ?`,
      [
        position,
        education,
        experience,
        startDate,
        endDate,
        companyProfile,
        responsibility,
        requirement,
        status,
        id,
      ]
    );
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Failed to update job" }, { status: 500 });
    }

    const [updatedRows] = await db.query('SELECT * FROM jobs WHERE id = ?', [id]);
    return NextResponse.json(updatedRows[0], { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
