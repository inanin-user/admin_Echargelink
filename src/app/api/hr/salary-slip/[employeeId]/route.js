import { getCurrentUser } from "../../../../../../lib/getCurrentUser";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/employeeSalarySlip").Row} Row */
/** @typedef {import("@/mysql_types/employeeSalarySlip").Payload} Payload */

export const GET = async (request, { params }) => {
  const { employeeId } = params;
  const currentUser = await getCurrentUser();

  try {
    const rows = await db.query(
      `SELECT id AS _id, employeeId, date, startDate, endDate, payMethod, bankAcNumber, hourWorked, title, client, createdAt, updatedAt FROM hr_salary_slip WHERE employeeId = ? AND client = ?`,
      [employeeId, currentUser.client]
    );
    return new Response(JSON.stringify(rows), { status: 200 });
  } catch (error) {
    return new Response("Failed to fetch salary slips", { status: 500 });
  }
};

export const POST = async (request) => {
  try {
    const salarySlipData = await request.json();
    const currentUser = await getCurrentUser();

    // Basic validation
    if (!salarySlipData.employeeId || !salarySlipData.title) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const result = await db.query(
      `INSERT INTO hr_salary_slip (employeeId, date, startDate, endDate, payMethod, bankAcNumber, hourWorked, title, client, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        salarySlipData.employeeId,
        salarySlipData.date,
        salarySlipData.startDate,
        salarySlipData.endDate,
        salarySlipData.payMethod,
        salarySlipData.bankAcNumber,
        salarySlipData.hourWorked,
        salarySlipData.title,
        currentUser.client,
      ]
    );
    const newId = result.insertId;
    const newSalarySlip = await db.query(
      `SELECT id AS _id, employeeId, date, startDate, endDate, payMethod, bankAcNumber, hourWorked, title, client, createdAt, updatedAt FROM hr_salary_slip WHERE id = ?`,
      [newId]
    );
    return new Response(JSON.stringify(newSalarySlip[0]), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error saving salary slip:", error);
    return new Response(
      JSON.stringify({ error: "Failed to save salary slip" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};